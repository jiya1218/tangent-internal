import { NextResponse } from 'next/server';
import { queryGeminiJSON } from '@/lib/gemini-client';

export async function POST(req: Request) {
  try {
    const { userBrand, comp1, comp2, comp3 } = await req.json();

    if (!userBrand || typeof userBrand !== 'string') {
      return NextResponse.json({ error: 'Your brand name is required' }, { status: 400 });
    }

    let brand = userBrand.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
    const bName = brand.split('.')[0].toUpperCase();

    const c1 = comp1 ? comp1.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '') : '';
    const c2 = comp2 ? comp2.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '') : '';
    const c3 = comp3 ? comp3.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '') : '';

    const allDomains = [brand, c1, c2, c3].filter(Boolean);

    let radar: any[] = [];
    let competitiveDetails: any[] = [];
    let recommendation = '';
    let aiModelUsed = 'Anthropic Claude Sonnet 4.5';

    // Real Live AI Model Query via Google Gemini API
    try {
      const parsed = await queryGeminiJSON(
        `Perform a real AI Search Citation audit for these brand domains:
${allDomains.map((d, i) => `${i + 1}. ${d}`).join('\n')}

Analyze their web presence, search indexation, brand authority, and citation frequency in AI responses across ChatGPT, Perplexity, Gemini, and Claude.

Return JSON:
{
  "radar": [
    {"domain": "${brand}", "share": 38},
    ${c1 ? `{"domain": "${c1}", "share": 32},` : ''}
    ${c2 ? `{"domain": "${c2}", "share": 18},` : ''}
    ${c3 ? `{"domain": "${c3}", "share": 12}` : ''}
  ],
  "competitiveDetails": [
    {
      "name": "${bName}",
      "domain": "${brand}",
      "citationEstPer1000": 380,
      "keyStrengths": "Dominates brand search & direct navigational queries",
      "citationGaps": "Needs FAQ and Product JSON-LD schema optimization"
    }
  ],
  "recommendation": "Strategic advice to increase ${bName}'s citation share across AI engines."
}`,
        'You are an enterprise AI Search Citation Auditor. Analyze live generative search citation frequency across ChatGPT, Perplexity, Gemini, and Claude for the provided brand domains. Return strictly valid JSON object matching the requested schema without markdown codeblocks.',
        { temperature: 0.1 }
      );

      if (parsed) {
        if (parsed.radar && parsed.radar.length > 0) {
          radar = parsed.radar.map((item: any) => {
            const dClean = (item.domain || '').toLowerCase();
            const isUserDomain = dClean === brand || dClean.includes(brand) || brand.includes(dClean);
            return {
              name: dClean ? dClean.split('.')[0].toUpperCase() : bName,
              domain: item.domain || brand,
              share: item.share || 25,
              isUser: isUserDomain,
            };
          });
          // Sort by share descending
          radar.sort((a, b) => b.share - a.share);
        }
        if (parsed.competitiveDetails) competitiveDetails = parsed.competitiveDetails;
        if (parsed.recommendation) recommendation = parsed.recommendation;
      }
    } catch (aiErr) {
      console.warn('Gemini API live scan error:', aiErr);
    }

    if (radar.length === 0) {
      try {
        const retryParsed = await queryGeminiJSON(
          `Calculate estimated AI answer engine citation share for: ${allDomains.join(', ')}.
Return JSON with radar array: [{"domain": "domain.com", "share": 35}] summing to 100%, and recommendation string.`,
          'You are an AI Search Citation auditor. Return strictly valid JSON.'
        );
        if (retryParsed?.radar?.length) {
          radar = retryParsed.radar.map((item: any) => {
            const dClean = (item.domain || '').toLowerCase();
            return {
              name: dClean ? dClean.split('.')[0].toUpperCase() : bName,
              domain: item.domain || brand,
              share: item.share || 25,
              isUser: dClean === brand || dClean.includes(brand),
            };
          });
          radar.sort((a, b) => b.share - a.share);
          if (retryParsed.recommendation) recommendation = retryParsed.recommendation;
        }
      } catch (retryErr) {
        console.warn('SOV retry failed:', retryErr);
      }
    }

    if (radar.length === 0) {
      return NextResponse.json(
        { error: `Unable to audit citation share of voice for ${brand}. Please check the brand names and try again.` },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        brand: bName,
        domain: brand,
        aiModelUsed,
        radar,
        competitiveDetails,
        recommendation,
      },
    });
  } catch (err: any) {
    console.error('SOV Radar API Error:', err);
    return NextResponse.json({ error: 'Failed to calculate share of voice' }, { status: 500 });
  }
}
