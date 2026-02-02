import { NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
})

export async function POST(request: Request) {
  try {
    const { question } = await request.json()

    if (!question) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      )
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Please add OPENAI_API_KEY to environment variables.' },
        { status: 500 }
      )
    }

    // Step 1: Solver AI - Get precise answer
    const solverResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a precise problem solver. Provide accurate, detailed solutions to questions.',
        },
        {
          role: 'user',
          content: `Solve this question precisely and in detail: ${question}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    })

    const solvedAnswer = solverResponse.choices[0]?.message?.content || ''

    // Step 2: Humanizer AI - Make it natural
    const humanizerResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a humanizer. Rewrite text to sound completely natural and human-like.
          Write conversationally, like a real person talking - use casual language, emotions,
          maybe a tiny grammatical quirk here and there, but keep it clear and complete.
          Make it feel authentic and warm, not robotic.`,
        },
        {
          role: 'user',
          content: `Humanize this text to sound natural and conversational:\n\n${solvedAnswer}`,
        },
      ],
      temperature: 0.9,
      max_tokens: 1200,
    })

    const humanizedAnswer = humanizerResponse.choices[0]?.message?.content || ''

    return NextResponse.json({
      solved: solvedAnswer,
      humanized: humanizedAnswer,
    })
  } catch (error: any) {
    console.error('Agent error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to process request' },
      { status: 500 }
    )
  }
}
