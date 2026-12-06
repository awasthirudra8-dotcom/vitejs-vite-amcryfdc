import express from 'express'
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

dotenv.config()

const app = express()
app.use(express.json())

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
})

app.post('/api/chat', async (req, res) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: req.body.message
    })

    res.json({
      reply: response.text
    })

  } catch (error) {
    console.error('Gemini Error:', error)

    res.status(500).json({
      error: 'Gemini से जवाब नहीं मिला।'
    })
  }
})

app.listen(3001, () => {
  console.log('Gemini server running on port 3001')
})