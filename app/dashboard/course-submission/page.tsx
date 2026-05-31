'use client';

import PageHeader from '@/components/ui/PageHeader';
import CourseSubmissionForm from '@/components/dashboard/academics/CourseSubmissionForm';

export default function CourseSubmissionPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Submission"
        description="Submit your courses for the current semester."
      />
      <CourseSubmissionForm />
    </div>
  );
}
