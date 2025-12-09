import { NextResponse } from 'next/server'
import { Resend } from 'resend'

// Initialize Resend with your API key
const resend = new Resend(process.env.RESEND_API_KEY!)

export async function POST(request: Request) {
  try {
    // Verify environment variables are set
    if (!process.env.RESEND_API_KEY || !process.env.SALES_TEAM_EMAIL || !process.env.FROM_EMAIL) {
      throw new Error('Missing required environment variables')
    }

    console.log("Environment variables present:", {
      apiKey: !!process.env.RESEND_API_KEY,
      apiKeyLength: process.env.RESEND_API_KEY?.length,
      salesEmail: process.env.SALES_TEAM_EMAIL,
      fromEmail: process.env.FROM_EMAIL
    });
    
    const body = await request.json()
    const { name, email, phone, service, projectDetails } = body

    const emailAddresses = process.env.SALES_TEAM_EMAIL!.split(',').map(email => email.trim())
    const primaryEmail = emailAddresses[0]
    const ccEmails = emailAddresses.slice(1)

    const emailData = {
      from: process.env.FROM_EMAIL!, // Your verified sender email
      to: primaryEmail, // Primary recipient
      cc: ccEmails.length > 0 ? ccEmails : undefined, // CC recipients if any
      subject: `New Quote Request from ${name} - ${service}`,
      html: `
        <h2>New Quote Request</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Service Requested:</strong> ${service}</p>
        <p><strong>Project Details:</strong></p>
        <p>${projectDetails}</p>
      `,
    }

    const { data, error } = await resend.emails.send(emailData)
    
    if (error) {
      console.error('Resend Error:', error)
      throw new Error(`Resend API error: ${error.message}`)
    }

    console.log('Resend Response:', data)
    return NextResponse.json({ success: true, data })
  } catch (error: unknown) {
    console.error("Error sending email:", error)
    // Return more detailed error information
    return NextResponse.json(
      { 
        error: "Failed to send quote request",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
} 