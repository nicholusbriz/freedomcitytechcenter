'use client';

import Link from 'next/link';
import Button from '@/components/ui/Button';

interface CourseSubmissionButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  hasCourses?: boolean;
}

export default function CourseSubmissionButton({
  variant = 'primary',
  className = '',
  hasCourses = false,
}: CourseSubmissionButtonProps) {
  return (
    <Link href="/dashboard/course-submission">
      <Button variant={variant} fullWidth={false} className={className}>
        {hasCourses ? 'Edit Courses' : 'Submit Courses'}
      </Button>
    </Link>
  );
}
