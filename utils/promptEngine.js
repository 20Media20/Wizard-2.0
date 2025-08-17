
export function continuumBuckets(value){
  const v = Math.max(0, Math.min(100, Number(value)||0));
  if (v <= 20) return { id: 'clipart', label: 'Clean clip art', tags: ['flat shapes','simple silhouettes','bold edges','minimal shading'] };
  if (v <= 40) return { id: 'vector', label: 'Flat vector', tags: ['crisp vectors','limited shading','posterized color'] };
  if (v <= 60) return { id: 'painterly', label: 'Painterly', tags: ['brush texture','layered paint','artful rendering'] };
  if (v <= 80) return { id: 'stylized-photo', label: 'Stylized photoreal', tags: ['realistic lighting','polished surfaces','subtle film grain'] };
  return { id: 'cinematic', label: 'Cinematic photoreal', tags: ['cinema lighting','rich contrast','depth of field'] };
}
export const colorMoods = { Neutral:'balanced palette, soft contrast', Warm:'warm palette, golden tones', Cool:'cool palette, teal and sapphire accents', Vivid:'high saturation, energetic color', Monochrome:'monochrome treatment with accent color' };
export const photoLenses = { 'Standard 50mm':'natural perspective, gentle bokeh', 'Wide 24mm':'dynamic framing, exaggerated perspective', 'Tele 85mm':'compressed background, creamy bokeh', 'Vintage Glass':'soft bloom, halation, subtle chromatic aberration', 'Anamorphic':'cinema aspect feel, horizontal bokeh hints' };
export const extras = { Spotlight:'theatrical spotlight shaping the scene', Haze:'stage haze for light beams and atmosphere', Motion:'subtle motion blur for energy', Bokeh:'soft background bokeh for depth' };
export function buildPromptV2({ showName, theme, keywords, preset, continuum, mood, lens, extraFlags, mustColors }){
  const bucket = continuumBuckets(continuum);
  const extraList = Object.entries(extraFlags||{}).filter(([,v])=>v).map(([k])=>extras[k]).filter(Boolean);
  const colorClause = Array.isArray(mustColors) && mustColors.length ? ' Ensure the palette includes: ' + mustColors.join(', ') + '.' : '';
  const bits = [
    'Create artwork for the dance show titled "' + showName + '".',
    preset ? 'Style preset: ' + preset + '.' : '',
    theme ? 'Theme: ' + theme + '.' : '',
    keywords ? 'Keywords: ' + keywords + '.' : '',
    'Visual intent: ' + bucket.label + ' (' + bucket.tags.join(', ') + ').',
    mood && colorMoods[mood] ? 'Color mood: ' + mood + ', ' + colorMoods[mood] + '.' : '',
    lens && photoLenses[lens] ? 'Photography influence: ' + lens + ', ' + photoLenses[lens] + '.' : '',
    extraList.length ? 'Atmosphere: ' + extraList.join(', ') + '.' : '',
    'Design the show title as part of the scene creatively, not a flat overlay.',
    'Integrate the title in a way that suits the theme and the title.',
    'Keep a clean, poster-ready composition with space for additional details.',
    colorClause
  ].filter(Boolean);
  return bits.join(' ');
}
