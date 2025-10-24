import React from 'react';
import TeacherDashboard from '../pages/teacher/TeacherDashboard';
import TeacherAttendance from '../pages/teacher/TeacherAttendance';
import ClassAttendance from '../pages/teacher/ClassAttendance';
import ParentNotifications from '../pages/teacher/ParentNotifications';
import TeacherStudents from '../pages/teacher/TeacherStudents';
import TeacherReports from '../pages/teacher/TeacherReports';
import StudentDashboard from '../pages/student/StudentDashboard';
import StudentAttendance from '../pages/student/StudentAttendance';
import StudentHistory from '../pages/student/StudentHistory';

const PageRenderer = ({ currentPage, isSticky, classes = [], activeSessions = [], onStartSession = async () => ({}), onCompleteSession = async () => ({}) }) => {
  const safeProps = { classes, activeSessions, onStartSession, onCompleteSession };

  const getPageComponent = () => {
    switch (currentPage) {
      case 'teacher_dashboard':
        return <TeacherDashboard {...safeProps} />;
      case 'teacher_attendance':
        return <TeacherAttendance {...safeProps} />;
      case 'teacher_class_attendance':
        return <ClassAttendance {...safeProps} />;
      case 'teacher_parent_notifications':
        return <ParentNotifications {...safeProps} />;
      case 'teacher_students':
        return <TeacherStudents {...safeProps} />;
      case 'teacher_reports':
        return <TeacherReports {...safeProps} />;
      case 'student_dashboard':
        return <StudentDashboard {...safeProps} />;
      case 'student_attendance':
        return <StudentAttendance {...safeProps} />;
      case 'student_history':
        return <StudentHistory {...safeProps} />;
      default:
        return (
          <div className="min-h-[50vh] flex flex-col items-center justify-center">
            <div className="text-6xl mb-4">🤔</div>
            <h1 className="text-2xl font-semibold mb-2 text-[var(--text-primary)]">Page Not Found</h1>
            <p className="text-[var(--text-secondary)]">The page you're looking for doesn't exist.</p>
          </div>
        );
    }
  };

  return (
    <div 
      key={currentPage} 
      className={`
        animate-fade-in transition-all duration-300 ease-in-out
        ${isSticky ? 'pt-4' : ''}
      `}
    >
      <div className="page-shell--light p-6 md:p-8 rounded-2xl">
        <div className="max-w-[var(--content-max-width)] mx-auto">
          {getPageComponent()}
        </div>
      </div>
    </div>
  );
};

export default PageRenderer;