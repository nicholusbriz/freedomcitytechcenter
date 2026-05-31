'use client';

import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface HomeLandingProps {
  isAuthenticated?: boolean;
  onLogin: () => void;
  onRegister: () => void;
}

const features = [
  {
    title: 'Cleaning Registration',
    description: 'Register for your assigned cleaning day with our automated scheduling system. View available slots and manage your cleaning schedule efficiently.',
  },
  {
    title: 'Course Management',
    description: 'Submit and manage your course enrollments with credits tracking. Get real-time updates on your academic progress and graduation requirements.',
  },
  {
    title: 'Grade Tracking',
    description: 'Monitor your weekly grades and academic performance with detailed progress reports. Track your improvement over time with visual analytics.',
  },
  {
    title: 'Student Directory',
    description: 'Connect with fellow students and staff members. View profiles, find classmates, and build your academic network.',
  },
  {
    title: 'Attendance System',
    description: 'Track your cleaning day attendance and view your participation history. Stay accountable with automated attendance recording.',
  },
  {
    title: 'Admin Dashboard',
    description: 'Comprehensive management tools for administrators. Create cleaning schedules, assign duties, and manage student registrations efficiently.',
  },
];

const testimonials = [
  {
    initials: 'NT',
    name: 'Nicholus Turyamureba',
    role: 'Software Engineer expert',
    quote: 'The grade tracking system helps me monitor my progress in real-time. It\'s been a game-changer for my studies!',
  },
  {
    initials: 'MN',
    name: 'Mercy Nalubega',
    role: 'Applied Health Student',
    quote: 'The course registration system is so intuitive! I can easily manage my schedule. This platform has made my academic life easier.',
  },
  {
    initials: 'PA',
    name: 'Princess Agatha',
    role: 'Applied Health Student',
    quote: 'Finding tutors has been incredible. The personalized support helped me master difficult concepts. I feel more confident.',
  },
];

const stats = [
  { value: '1500+', label: 'Students Enrolled' },
  { value: '50+', label: 'Expert Faculty' },
  { value: '95%', label: 'Employment Rate' },
];

const dashboardLinkClass = cn(
  'inline-flex items-center justify-center rounded-xl bg-blue-600 font-medium text-white shadow-sm transition-all duration-200 hover:bg-blue-700 hover:shadow-md',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'
);

function AnimatedCounter({ value, duration = 2000 }: { value: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const numericValue = parseInt(value.replace(/[^0-9]/g, ''));
  const suffix = value.replace(/[0-9]/g, '');

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeOut * numericValue));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [numericValue, duration]);

  return (
    <span>
      {count.toLocaleString()}{suffix}
    </span>
  );
}

function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={cn(
        'transition-all duration-1000 ease-out',
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      )}
    >
      {children}
    </div>
  );
}

export default function HomeLanding({
  isAuthenticated = false,
  onLogin,
  onRegister,
}: HomeLandingProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Image
                src="/selfless.png"
                alt="Freedom City Tech Center"
                width={40}
                height={40}
                className="rounded-xl transition-transform duration-200"
                style={{ width: 'auto', height: 'auto' }}
              />
            </div>
            <span className="text-lg font-semibold text-slate-900">Freedom City Tech Center</span>
          </div>
          <nav className="hidden items-center gap-6 md:flex">
            {['Features', 'About', 'Testimonials'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors duration-200"
              >
                {item}
              </a>
            ))}
            {isAuthenticated ? (
              <Link href="/dashboard" className={dashboardLinkClass + ' px-4 py-2 text-sm'}>
                Dashboard
              </Link>
            ) : (
              <Button size="sm" onClick={onLogin} className="bg-blue-600 hover:bg-blue-700">
                Sign In
              </Button>
            )}
          </nav>
          <div className="flex items-center gap-2 md:hidden">
            {isAuthenticated ? (
              <Link href="/dashboard" className={dashboardLinkClass + ' px-3 py-1.5 text-sm'}>
                Dashboard
              </Link>
            ) : (
              <Button size="sm" onClick={onLogin} className="bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 animate-freedom-glow">
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn delay={100}>
              <p className="mb-4 inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-sm font-medium text-slate-600">
                Trusted by 1500+ students
              </p>
            </FadeIn>
            <FadeIn delay={200}>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-slate-900">
                Freedom City Tech Center
                <span className="block mt-2 text-slate-700">Tracking System</span>
              </h1>
            </FadeIn>
            <FadeIn delay={300}>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 leading-relaxed">
                Track grades, manage schedules, and access everything you need in one powerful platform.
                Your academic journey, streamlined.
              </p>
            </FadeIn>
            <FadeIn delay={400}>
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                {isAuthenticated ? (
                  <Link href="/dashboard" className={dashboardLinkClass + ' min-w-[180px] px-6 py-3 text-base'}>
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Button
                      size="lg"
                      onClick={onRegister}
                      className="min-w-[180px] bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow-md transition-all duration-200"
                    >
                      Get Started Free
                    </Button>
                    <Button
                      size="lg"
                      variant="secondary"
                      onClick={onLogin}
                      className="min-w-[180px] border-2 border-slate-300 text-slate-700 hover:bg-slate-50 transition-all duration-200"
                    >
                      Sign Up
                    </Button>
                  </>
                )}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-slate-100 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {[
              { value: '1500+', label: 'Active Students' },
              { value: '10,000+', label: 'Grades Tracked' },
              { value: '500+', label: 'Cleaning Duties' },
              { value: '99.9%', label: 'Uptime' },
            ].map((stat, index) => (
              <FadeIn key={stat.label} delay={500 + index * 100}>
                <div className="text-center">
                  <p className="text-3xl font-bold text-slate-900 sm:text-4xl">
                    <AnimatedCounter value={stat.value} />
                  </p>
                  <p className="mt-2 text-sm text-slate-600 font-medium">{stat.label}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn delay={600}>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-slate-900">
                Everything you need
              </h2>
              <p className="mt-4 text-lg text-slate-600">
                Powerful features designed to streamline your academic journey
              </p>
            </div>
          </FadeIn>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <FadeIn key={feature.title} delay={700 + index * 100}>
                <article className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="mb-4 h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xl group-hover:bg-blue-100 transition-colors duration-200">
                    {index + 1}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feature.description}</p>
                  <a href="#" className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 group-hover:translate-x-1 transition-all duration-200">
                    Learn more
                    <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                </article>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn delay={1300}>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-slate-900">
                Loved by students
              </h2>
              <p className="mt-4 text-lg text-slate-600">See what our community has to say</p>
            </div>
          </FadeIn>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <FadeIn key={testimonial.name} delay={1400 + index * 100}>
                <article className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 font-semibold">
                      {testimonial.initials}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{testimonial.name}</p>
                      <p className="text-sm text-slate-600">{testimonial.role}</p>
                    </div>
                  </div>
                  <p className="text-slate-600 leading-relaxed">"{testimonial.quote}"</p>
                </article>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="bg-linear-to-br from-blue-600 via-purple-600 to-pink-600 py-20 text-white relative overflow-hidden animate-aurora">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yIDItNCAyLTRzLTItMi00LTJjMCAwLTItMi0yLTRzMi0yIDItNCAyIDAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0YzAgMCAyIDIgMiA0cy0yIDItMiA0eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <FadeIn delay={1700}>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl animate-text-shimmer">About Freedom City Tech Center</h2>
              <p className="mt-4 text-lg text-white/90 leading-relaxed">
                Where innovation meets opportunity in technology education. We empower the next generation of tech leaders through cutting-edge programs and hands-on learning experiences.
              </p>
            </div>
          </FadeIn>
          <div className="mt-16 grid gap-8 sm:grid-cols-3">
            {stats.map((stat, index) => (
              <FadeIn key={stat.label} delay={1800 + index * 100}>
                <div className="text-center group">
                  <p className="text-4xl font-bold animate-gold-shimmer group-hover:scale-110 transition-transform duration-300 animate-float">
                    <AnimatedCounter value={stat.value} />
                  </p>
                  <p className="mt-2 text-sm text-white/90 font-medium animate-slide-up">{stat.label}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <FadeIn delay={2100}>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl bg-linear-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              Ready to get started?
            </h2>
            <p className="mt-4 text-lg text-slate-600 leading-relaxed">
              Join thousands of students already transforming their academic journey with our platform.
            </p>
          </FadeIn>
          <FadeIn delay={2200}>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              {isAuthenticated ? (
                <Link href="/dashboard" className={dashboardLinkClass + ' min-w-[180px] px-6 py-3 text-base'}>
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Button
                    size="lg"
                    onClick={onRegister}
                    className="min-w-[180px] bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40 hover:scale-105 transition-all duration-300 animate-bounce-in animate-pulse-glow"
                  >
                    Get Started Free
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={onLogin}
                    className="min-w-[180px] border-2 border-violet-200 text-violet-600 hover:bg-violet-50 hover:border-violet-300 transition-all duration-300 animate-slide-up"
                  >
                    Learn More
                  </Button>
                </>
              )}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-linear-to-br from-slate-900 to-slate-800 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Image
                  src="/selfless.png"
                  alt="Freedom City Tech Center"
                  width={32}
                  height={32}
                  className="rounded-xl"
                  style={{ width: 'auto', height: 'auto' }}
                />
                <span className="font-semibold bg-linear-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                  Freedom City Tech Center
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Leading technology education for tomorrow's innovators.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4 text-violet-400">Features</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                {['Grade Tracking', 'Cleaning Days', 'Performance Analytics', 'Credit Tracking'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-violet-400 transition-colors duration-200 inline-flex items-center group">
                      {item}
                      <span className="ml-1 w-0 group-hover:w-2 h-0.5 bg-violet-400 transition-all duration-300" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4 text-violet-400">Resources</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                {['Student Dashboard', 'Policy Center', 'Cleaning Schedule', 'My Grades'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-violet-400 transition-colors duration-200 inline-flex items-center group">
                      {item}
                      <span className="ml-1 w-0 group-hover:w-2 h-0.5 bg-violet-400 transition-all duration-300" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4 text-violet-400">Contact</h3>
              <div className="space-y-2 text-sm text-slate-400">
                <p className="font-semibold text-white">Kiwanuka Tonny</p>
                <p>Manager, Freedom City Tech Center</p>
                <p>Graduate, BYU Idaho</p>
                <p className="text-violet-400">+256 761996296</p>
                <p>Kampala, Uganda</p>
              </div>
            </div>
          </div>
          <div className="mt-12 border-t border-slate-700 pt-8 text-center text-sm text-slate-400">
            <p>© 2024 Freedom City Tech Center. All rights reserved.</p>
            <p className="mt-2">Developed by Nicholus Turyamureba • Student at BYU Idaho</p>
            <p className="mt-1">Freedom City Tech Center • Kampala, Uganda</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
