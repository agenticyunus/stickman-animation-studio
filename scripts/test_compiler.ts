import { compileToBlueprint, generateTsxCode } from '../shared/stickman/compiler';
import { generateBlueprintWithFallback } from '../shared/stickman/llm';

async function main() {
  const cases = [
    { topicOrScript: 'What if you could rewind 10 seconds?', style: 'what-if' as const, aspectRatio: '16:9' as const, targetDurationSec: 25 },
    { topicOrScript: 'A mother handed her son a $100 bill and told him to buy peace.', style: 'dark-parable' as const, aspectRatio: '9:16' as const, targetDurationSec: 45 },
    { topicOrScript: 'How compound habits reshape your decade. First you start tiny. Next you stay consistent. Finally results explode.', style: 'whiteboard-sketch' as const, aspectRatio: '1:1' as const, targetDurationSec: 90 },
    { topicOrScript: 'Why seventy-four marching soldiers shook down an iron bridge.', style: 'cartoon-3d' as const, aspectRatio: '9:16' as const, targetDurationSec: 60 },
  ];

  for (const c of cases) {
    const bp = compileToBlueprint(c);
    const tsx = generateTsxCode(bp);
    if (bp.shots.length < 3) throw new Error(`Expected >=3 shots for ${c.style}`);
    if (bp.totalFrames !== c.targetDurationSec * 30) throw new Error(`Duration mismatch for ${c.style}`);
    if (!tsx.includes('CustomEpisodeComposition')) throw new Error(`Missing CustomEpisodeComposition in ${c.style}`);
    console.log(`[PASS] ${c.style} | ${c.aspectRatio} | ${c.targetDurationSec}s -> ${bp.shots.length} shots, ${bp.words.length} timed words, ${tsx.length} TSX chars`);
  }

  // Test automatic Revert to Pure Code Engine when AI model selected without API key
  const fb = await generateBlueprintWithFallback({
    topicOrScript: 'Test missing key fallback',
    style: 'what-if',
    aspectRatio: '16:9',
    targetDurationSec: 20,
    modelUsed: 'gemini-flash',
    apiKey: '',
  });
  if (!fb.usedFallbackToCode || fb.blueprint.modelUsed !== 'code-only') {
    throw new Error('Expected fallback to code-only when API key missing');
  }
  console.log(`[PASS] Missing API key fallback: ${fb.notice}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
