import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { ensureDecimatorReady } from '@autoremesher/wasm';
import type { SpzModule } from '@adobe/spz';
import { Py3sCodec, type Py3sMetadata } from '../../src/lib/py3sCodec';
import { generateNilapatCollision } from '../../src/dashboard/utils/nilapatCollision';
import { createSpzCloudFromPly, createSpzCloudFromSplat } from '../../src/dashboard/services/maiyarabImporter.api';
import { parseBinaryPlyFastChunked, parseSplatBufferGeometry } from '../../src/dashboard/ThreeDModelPage/components/MeshConverter/MeshFormatParsers';
import { reconstructMeshFromPointCloudAsync } from '../../src/dashboard/ThreeDModelPage/components/MeshConverter/MeshPointCloudReconstruction';
import { repairPrintSurfaceForExport } from '../../src/dashboard/components/chat/ChatPrintGeometry';
import { exportMeshPartsTo3mf } from '../../src/dashboard/components/chat/Chat3mfExporter';
import { MATCHANU_15_COLLIDER_TRIANGLE_BUDGET } from '../../src/dashboard/components/chat/hooks/splatConversion/splatConversionTypes';

type Placement = { scale: number; offset: [number, number, number] };
type ConversionRequest = {
  source: ArrayBuffer;
  format: 'ply' | 'splat';
  placement?: Placement;
  config: {
    fileName: string;
    heightMm: number;
    exportMode?: string;
    material?: string;
    layerHeight?: number;
    infillPercent?: number;
    supportType?: string;
    supportPlacement?: string;
    overhangAngleDeg?: number;
    systemPrompt?: string;
  };
};

function meshData(geometry: THREE.BufferGeometry) {
  return {
    positions: Float32Array.from(geometry.getAttribute('position').array),
    indices: Uint32Array.from(geometry.getIndex()!.array),
  };
}

async function makeContainer(request: ConversionRequest, placement: Placement, solid: THREE.BufferGeometry,
  collider: THREE.BufferGeometry, validation: string) {
  const { config } = request;
  const cloud = request.format === 'ply' ? createSpzCloudFromPly(request.source) : createSpzCloudFromSplat(request.source);
  const { scale, offset: [x, y, z] } = placement;
  const logScale = Math.log(scale);
  for (let i = 0; i < cloud.positions.length; i += 3) {
    // Keep the data in RDF for the encoder, which converts to SPZ's canonical frame.
    cloud.positions[i] = cloud.positions[i] * scale + x;
    cloud.positions[i + 1] = cloud.positions[i + 1] * scale - y;
    cloud.positions[i + 2] = cloud.positions[i + 2] * scale - z;
    cloud.scales[i] += logScale;
    cloud.scales[i + 1] += logScale;
    cloud.scales[i + 2] += logScale;
  }
  const spzUrl = new URL('./spz.js', import.meta.url).href;
  const { default: createSpzModule } = await import(spzUrl) as { default: () => Promise<SpzModule> };
  const spz = await createSpzModule();
  const spzData = spz.saveSpzToBuffer(cloud, { from: spz.CoordinateSystem.RDF, version: 4, sh1Bits: 5, shRestBits: 4 });

  const material = new THREE.MeshStandardMaterial({ color: 0x22d3ee });
  const mesh = new THREE.Mesh(collider, material);
  mesh.name = 'ColliderMesh';
  const colliderData = new Uint8Array(await new GLTFExporter().parseAsync(mesh, { binary: true }) as ArrayBuffer);
  material.dispose();

  const modelName = config.fileName.replace(/\.py3s$/i, '');
  const heightMm = config.heightMm;
  const printProfile = {
    material: config.material,
    layerHeightMm: config.layerHeight,
    infillPercent: config.infillPercent,
    supportType: config.supportType,
    supportPlacement: config.supportPlacement,
    overhangAngleDeg: config.overhangAngleDeg,
  };
  const metadata: Py3sMetadata = {
    ...config,
    format: 'py3s', version: '2.0.0', generator: 'PyGrassReal SangThong', created: new Date().toISOString(),
    asset: { name: modelName, pointCount: cloud.numPoints },
    collision: { format: 'glb', type: 'mesh', vertexCount: collider.getAttribute('position').count,
      faceCount: collider.getIndex()!.count / 3, colliderFlipped: false },
    alignment: { origin: 'ground-center', scaleRatio: 1, rotation: [0, 0, 0], offset: [0, 0, 0] },
    printProfile,
  };
  let print3mfData: Uint8Array | undefined;
  if (config.exportMode !== 'compact-ue5') {
    const bounds = solid.boundingBox!;
    const size = bounds.getSize(new THREE.Vector3());
    const print = await exportMeshPartsTo3mf([{
      id: 'print-model', name: modelName, geometry: solid, center: bounds.getCenter(new THREE.Vector3()),
      color: '#D4A373', vertexCount: solid.getAttribute('position').count, triangleCount: solid.getIndex()!.count / 3,
    }], { modelName, targetHeightMm: heightMm, printProfile });
    print3mfData = new Uint8Array(await print.arrayBuffer());
    metadata.dimensionsMm = { width: size.x * heightMm / size.y, height: heightMm, depth: size.z * heightMm / size.y };
    metadata.printing = { format: '3mf', unit: 'millimeter', source: 'reconstructed-mesh', heightMm, validation,
      requiresSlicerReview: true };
  }
  return Py3sCodec.pack({ spzData, colliderData, metadata, print3mfData });
}

self.onmessage = async ({ data: request }: MessageEvent<ConversionRequest>) => {
  try {
    const filter = { minOpacity: 0.12, maxGaussianRadiusRatio: 0.05, gaussianRadiusScale: 1.2 };
    const points = request.format === 'ply'
      ? await parseBinaryPlyFastChunked(THREE, request.source, undefined, filter)
      : parseSplatBufferGeometry(THREE, request.source, { ...filter, densify: true });
    if (!points || points.getAttribute('position').count < 4) throw new Error('Not enough Gaussian points to reconstruct a surface');
    points.rotateX(Math.PI);
    points.computeBoundingBox();
    const bounds = points.boundingBox!;
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 2.2 / Math.max(size.x, size.y, size.z, 0.001);
    const placement: Placement = request.placement ?? { scale, offset: [-center.x * scale, -bounds.min.y * scale, -center.z * scale] };
    points.scale(placement.scale, placement.scale, placement.scale).translate(...placement.offset);

    const surface = await reconstructMeshFromPointCloudAsync(THREE, points, 96, {
      useTopology: true, preserveFeatures: true, smoothPasses: 4, solidifyTopology: true,
    }, async () => {});
    if (!surface.getIndex()?.count) throw new Error('Could not reconstruct a triangulated solid');
    const { geometry: solidGeometry, validation } = repairPrintSurfaceForExport(surface, request.config.heightMm);
    solidGeometry.computeBoundingBox();
    await ensureDecimatorReady();
    const { geometry: colliderGeometry } = generateNilapatCollision(surface, {
      type: 'mesh', flattenBase: false, maxMeshTriangles: MATCHANU_15_COLLIDER_TRIANGLE_BUDGET,
    });
    const solid = meshData(solidGeometry);
    const collider = meshData(colliderGeometry);
    let container: Uint8Array | undefined;
    let exportError: string | undefined;
    try {
      container = await makeContainer(request, placement, solidGeometry, colliderGeometry, validation);
    } catch (error) {
      exportError = error instanceof Error ? error.message : String(error);
    }
    const transfer = [solid.positions.buffer, solid.indices.buffer, collider.positions.buffer, collider.indices.buffer];
    if (container) transfer.push(container.buffer as ArrayBuffer);
    self.postMessage({ solid, collider, container, exportError }, { transfer });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : String(error) });
  }
};
