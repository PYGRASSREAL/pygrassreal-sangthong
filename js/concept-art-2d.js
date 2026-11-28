// =============================================================================
// PYGRASSREAL SANGTHONG - PROCEDURAL 2D CONCEPT ART GENERATOR
// Local Canvas 512x512 Concept Art Fallback (Lotus / Matchanu / Crystal / Conch)
// =============================================================================

/**
 * Synthesizes a 512x512 Thai fantasy concept illustration locally on an HTML5 Canvas
 * so users can drag art into Slot E / 3D sand even without cloud image keys.
 * @param {string} prompt
 * @returns {string} PNG data URL
 */
function renderProceduralConceptArt2D(prompt) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const lower = String(prompt || '').toLowerCase();

  // Dark studio backdrop for clean silhouette separation in 3D Relief / fal.ai Idol
  const bgGrad = ctx.createRadialGradient(256, 256, 40, 256, 256, 280);
  bgGrad.addColorStop(0, '#1e293b');
  bgGrad.addColorStop(0.65, '#090d16');
  bgGrad.addColorStop(1, '#020617');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle sacred halo ring
  ctx.save();
  ctx.translate(256, 260);
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 175, 0, Math.PI * 2);
  ctx.stroke();

  if (lower.includes('บัว') || lower.includes('lotus') || lower.includes('ดอก')) {
    // Pink-gold Celestial Lotus
    for (let i = 0; i < 10; i++) {
      ctx.save();
      ctx.rotate((i / 10) * Math.PI * 2);
      const pg = ctx.createLinearGradient(0, -150, 0, 20);
      pg.addColorStop(0, '#fdf2f8');
      pg.addColorStop(0.5, '#f472b6');
      pg.addColorStop(1, '#be185d');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-52, -75, 0, -155);
      ctx.quadraticCurveTo(52, -75, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    const centerGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, 48);
    centerGrad.addColorStop(0, '#fef08a');
    centerGrad.addColorStop(1, '#d97706');
    ctx.fillStyle = centerGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
  } else if (lower.includes('มัจฉา') || lower.includes('ลิง') || lower.includes('ยักษ์') || lower.includes('เทพ') || lower.includes('matchanu')) {
    // Radiant Matchanu Guardian Bust
    const bodyGrad = ctx.createLinearGradient(-80, -140, 80, 150);
    bodyGrad.addColorStop(0, '#f8fafc');
    bodyGrad.addColorStop(0.5, '#bae6fd');
    bodyGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, -10, 88, 108, 0, 0, Math.PI * 2);
    ctx.fill();
    // Golden Chada Crown
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-48, -90);
    ctx.lineTo(0, -195);
    ctx.lineTo(48, -90);
    ctx.closePath();
    ctx.fill();
    // Glowing eyes
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-32, -20, 16, 0, Math.PI * 2);
    ctx.arc(32, -20, 16, 0, Math.PI * 2);
    ctx.fill();
    // Mermaid fin tail
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.moveTo(-70, 90);
    ctx.quadraticCurveTo(0, 185, 95, 130);
    ctx.quadraticCurveTo(25, 105, -70, 90);
    ctx.fill();
  } else if (lower.includes('คริสตัล') || lower.includes('เพชร') || lower.includes('มณี') || lower.includes('แก้ว') || lower.includes('crystal')) {
    // Octagonal Chindamani Crystal
    const cg = ctx.createLinearGradient(-90, -160, 90, 160);
    cg.addColorStop(0, '#e0f2fe');
    cg.addColorStop(0.45, '#38bdf8');
    cg.addColorStop(1, '#9333ea');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0, -175);
    ctx.lineTo(95, -55);
    ctx.lineTo(75, 115);
    ctx.lineTo(0, 175);
    ctx.lineTo(-75, 115);
    ctx.lineTo(-95, -55);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();
  } else {
    // Default: Luminous Golden Conch
    const sg = ctx.createRadialGradient(-25, -30, 20, 0, 0, 165);
    sg.addColorStop(0, '#fef9c3');
    sg.addColorStop(0.45, '#facc15');
    sg.addColorStop(0.82, '#d97706');
    sg.addColorStop(1, '#78350f');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(0, 0, 110, 155, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Conch spiral grooves
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 6;
    for (let r = 35; r <= 125; r += 26) {
      ctx.beginPath();
      ctx.arc(0, -10, r, 0.2, Math.PI * 1.45);
      ctx.stroke();
    }
    // Radiant tip
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -145, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Prompt caption at bottom
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  const shortTitle = prompt.length > 30 ? prompt.slice(0, 30) + '...' : prompt;
  ctx.fillText('✨ ' + shortTitle, 256, 485);

  return canvas.toDataURL('image/png');
}
