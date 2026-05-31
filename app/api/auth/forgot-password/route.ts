import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { sendPasswordResetEmail } from '@/lib/email/send-password-reset';
import { forgotPasswordSchema } from '@/lib/validations/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? 'Invalid email' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase().trim();

    await connectDB();

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ message: 'Account not found' }, { status: 404 });
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetToken = resetCode;
    user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    try {
      await sendPasswordResetEmail(email, resetCode);
    } catch (emailError) {
      console.error('Resend email error:', emailError);

      if (process.env.NODE_ENV === 'development') {
        console.log(`[dev] Password reset code for ${email}: ${resetCode}`);
        return NextResponse.json({
          message:
            'Email could not be sent (check RESEND_FROM_EMAIL). Use the code shown below or in the server terminal.',
          devCode: resetCode,
        });
      }

      return NextResponse.json(
        { message: 'Unable to send reset email. Please try again later.' },
        { status: 503 }
      );
    }

    return NextResponse.json({ message: 'Reset code sent. Check your email.' });
  } catch (error) {
    console.error('Forgot password error:', error);

    if (error instanceof Error && error.message.includes('RESEND_API_KEY')) {
      return NextResponse.json(
        { message: 'Email service is not configured. Contact support.' },
        { status: 503 }
      );
    }

    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
