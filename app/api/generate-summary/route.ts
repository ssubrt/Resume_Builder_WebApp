import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { profile, internships, projects, courses, skills } = body;

    const API_KEY = process.env?.HUGGINGFACE_API_KEY!;

    const fallbackSummary = `${profile.full_name} is a ${skills?.length > 0 ? 'skilled' : 'motivated'} professional${skills?.length > 0 ? ` with expertise in ${skills.slice(0, 3).map((s: any) => s.name).join(', ')}` : ''}. ${internships?.length > 0 ? `With hands-on experience from ${internships.length} professional ${internships.length === 1 ? 'internship' : 'internships'}` : 'Eager to apply knowledge gained from academic and personal projects'}${projects?.length > 0 ? ` and ${projects.length} ${projects.length === 1 ? 'project' : 'projects'}` : ''}, ${profile.full_name.split(' ')[0]} brings a strong technical foundation${courses?.length > 0 ? ` and commitment to continuous learning through ${courses.length} completed ${courses.length === 1 ? 'certification' : 'certifications'}` : ' and eagerness to grow'}. Ready to contribute to innovative solutions and drive impactful results.`;

    if (!API_KEY || API_KEY === 'hf_your_api_key_here') {
      return NextResponse.json({ summary: fallbackSummary }, { status: 200,  });
    }

    const experienceText = internships?.map((i: any) => `${i.position} at ${i.company}`).join(', ') || 'various experiences';
    const skillsText = skills?.slice(0, 5).map((s: any) => s.name).join(', ') || 'multiple technologies';
    const projectsText = projects?.slice(0, 3).map((p: any) => p.title).join(', ') || 'personal projects';

    const textToSummarize = `${profile.full_name} is a professional with experience in ${experienceText}. They have worked on projects including ${projectsText}. Their skills include ${skillsText}. ${profile.bio || ''} They have completed ${courses?.length || 0} courses and ${projects?.length || 0} projects, demonstrating commitment to continuous learning and practical application of knowledge.`;

    const response = await fetch(
      'https://api-inference.huggingface.co/models/facebook/bart-large-cnn',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: textToSummarize,
          parameters: {
            max_length: 130,
            min_length: 60,
            do_sample: false,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Hugging Face API error:', response.status, errorText);

      if (response.status === 503) {
        return NextResponse.json(
          {
            summary: fallbackSummary,
            note: 'Model is loading, using generated summary'
          },
          { status: 200 }
        );
      }

      return NextResponse.json({ summary: fallbackSummary }, { status: 200 });
    }

    const result = await response.json();

    if (Array.isArray(result) && result.length > 0) {
      const summary = result[0]?.summary_text || result[0]?.generated_text || fallbackSummary;
      return NextResponse.json({ summary }, { status: 200 });
    }

    return NextResponse.json({ summary: fallbackSummary }, { status: 200 });
  } catch (error: any) {
    console.error('Error generating summary:', error);

    const { profile, internships, projects, courses, skills } = await request.json();
    const fallbackSummary = `${profile.full_name} is a skilled professional with diverse experience in technology and continuous learning.`;

    return NextResponse.json({ summary: fallbackSummary }, { status: 200 });
  }
}
