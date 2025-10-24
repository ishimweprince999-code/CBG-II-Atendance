import React, { useState, useEffect, useRef } from 'react';

const API_BASE = 'http://localhost:5000/api';

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  // local debounced query to avoid updating search on every keystroke
  const [query, setQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showStudentModal, setShowStudentModal] = useState(false);

  // Sample data
  const classes = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'L3', 'L4', 'L5'];
  const statusOptions = ['Active', 'Inactive', 'Probation'];

  // Detect mobile screen size
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Fetch students data
  useEffect(() => {
    fetchStudents();
  }, []);

  // Debounce search input (300ms)
  const searchDebounceRef = useRef(null);
  useEffect(() => {
    clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setSearchTerm(query);
    }, 300);
    return () => clearTimeout(searchDebounceRef.current);
  }, [query]);

  // Filter students based on search and filters
  useEffect(() => {
    let filtered = students;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.class.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Class filter
    if (selectedClass) {
      filtered = filtered.filter(student => student.class === selectedClass);
    }

    // Status filter
    if (selectedStatus) {
      filtered = filtered.filter(student => student.status === selectedStatus);
    }

    // Tab filter
    if (activeTab === 'active') {
      filtered = filtered.filter(student => student.status === 'Active');
    } else if (activeTab === 'inactive') {
      filtered = filtered.filter(student => student.status === 'Inactive');
    } else if (activeTab === 'probation') {
      filtered = filtered.filter(student => student.status === 'Probation');
    }

    setFilteredStudents(filtered);
  }, [students, searchTerm, selectedClass, selectedStatus, activeTab]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      // Simulate API call
      setTimeout(() => {
        const sampleStudents = [
          {
            id: 1,
            name: 'John Smith',
            rollNumber: 'S001',
            class: 'S1',
            email: 'john.smith@student.edu',
            phone: '+1234567890',
            status: 'Active',
            attendance: 92,
            parentName: 'Robert Smith',
            parentContact: '+1234567891',
            joinDate: '2023-09-01',
            address: '123 Main St, City, State'
          },
          {
            id: 2,
            name: 'Emma Johnson',
            rollNumber: 'S002',
            class: 'S1',
            email: 'emma.johnson@student.edu',
            phone: '+1234567892',
            status: 'Active',
            attendance: 88,
            parentName: 'Sarah Johnson',
            parentContact: '+1234567893',
            joinDate: '2023-09-01',
            address: '456 Oak Ave, City, State'
          },
          {
            id: 3,
            name: 'Michael Brown',
            rollNumber: 'S003',
            class: 'S2',
            email: 'michael.brown@student.edu',
            phone: '+1234567894',
            status: 'Probation',
            attendance: 65,
            parentName: 'James Brown',
            parentContact: '+1234567895',
            joinDate: '2023-09-01',
            address: '789 Pine Rd, City, State'
          },
          {
            id: 4,
            name: 'Sophia Davis',
            rollNumber: 'S004',
            class: 'S2',
            email: 'sophia.davis@student.edu',
            phone: '+1234567896',
            status: 'Active',
            attendance: 95,
            parentName: 'Lisa Davis',
            parentContact: '+1234567897',
            joinDate: '2023-09-01',
            address: '321 Elm St, City, State'
          },
          {
            id: 5,
            name: 'Daniel Wilson',
            rollNumber: 'S005',
            class: 'S3',
            email: 'daniel.wilson@student.edu',
            phone: '+1234567898',
            status: 'Inactive',
            attendance: 0,
            parentName: 'Thomas Wilson',
            parentContact: '+1234567899',
            joinDate: '2023-09-01',
            address: '654 Maple Dr, City, State'
          },
          {
            id: 6,
            name: 'Olivia Martinez',
            rollNumber: 'S006',
            class: 'S3',
            email: 'olivia.martinez@student.edu',
            phone: '+1234567800',
            status: 'Active',
            attendance: 91,
            parentName: 'Maria Martinez',
            parentContact: '+1234567801',
            joinDate: '2023-09-01',
            address: '987 Cedar Ln, City, State'
          }
        ];
        setStudents(sampleStudents);
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching students:', error);
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
      case 'Inactive': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
      case 'Probation': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  const getAttendanceColor = (attendance) => {
    if (attendance >= 90) return 'text-emerald-600 dark:text-emerald-400';
    if (attendance >= 75) return 'text-amber-600 dark:text-amber-400';
    return 'text-rose-600 dark:text-rose-400';
  };

  const openStudentDetails = (student) => {
    setSelectedStudent(student);
    setShowStudentModal(true);
  };

  const exportStudentsCSV = () => {
    const headers = ['Name', 'Roll Number', 'Class', 'Email', 'Phone', 'Status', 'Attendance %', 'Parent Name', 'Parent Contact'];
    const csvData = students.map(student => [
      student.name,
      student.rollNumber,
      student.class,
      student.email,
      student.phone,
      student.status,
      student.attendance,
      student.parentName,
      student.parentContact
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students-list.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      // small visual feedback - basic
      // In a full app, replace with toast notification
      // eslint-disable-next-line no-console
      console.log('Copied to clipboard:', text);
    } catch (err) {
      console.error('Clipboard copy failed', err);
    }
  };

  // Mobile-optimized components
  const MobileStudentCard = ({ student }) => (
    <div 
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm mb-3"
      onClick={() => openStudentDetails(student)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 dark:text-white text-base mb-1">
            {student.name}
          </h3>
          <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 mb-2">
            <span>#{student.rollNumber}</span>
            <span>•</span>
            <span>{student.class}</span>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
          {student.status}
        </span>
      </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Attendance</div>
          <div className={`font-bold ${getAttendanceColor(student.attendance)}`}>
            {student.attendance}%
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 dark:text-gray-400">Contact</div>
          <div className="font-medium text-gray-900 dark:text-white truncate flex items-center gap-2">
            <span className="truncate">{student.phone}</span>
            <button
              onClick={(e) => { e.stopPropagation(); copyToClipboard(student.phone); }}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xs"
              aria-label={`Copy phone ${student.phone}`}
            >
              📋
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Parent: {student.parentName}
        </div>
      </div>
    </div>
  );

  const StudentDetailsModal = () => {
    if (!selectedStudent) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Student Details
              </h2>
              <button
                onClick={() => setShowStudentModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            {/* Basic Info */}
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-3">
                {selectedStudent.name.split(' ').map(n => n[0]).join('')}
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {selectedStudent.name}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                #{selectedStudent.rollNumber} • {selectedStudent.class}
              </p>
              <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedStudent.status)}`}>
                {selectedStudent.status}
              </span>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 py-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  {selectedStudent.attendance}%
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Attendance</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  A
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Grade</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  12
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Absent</div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 dark:text-white">Contact Information</h4>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Email:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {selectedStudent.email}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Phone:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {selectedStudent.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Parent:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {selectedStudent.parentName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Parent Contact:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {selectedStudent.parentContact}
                  </span>
                </div>
              </div>
            </div>

            {/* Additional Info */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 dark:text-white">Additional Information</h4>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Join Date:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {new Date(selectedStudent.joinDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Address:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white text-right">
                    {selectedStudent.address}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3">
            <button className="flex-1 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
              Edit
            </button>
            <button className="flex-1 py-2 px-4 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600">
              Message
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                👨‍🎓 Students Management
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Manage student information and records
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
              >
                {showFilters ? '✕' : '🔍'}
              </button>
              <div className="hidden sm:block">
                <label htmlFor="page-search" className="sr-only">Search students</label>
                <input
                  id="page-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="ml-2 p-2 border rounded-lg bg-white dark:bg-gray-700 text-sm w-56"
                  placeholder="Search students..."
                />
              </div>
              <button
                onClick={exportStudentsCSV}
                className="p-2 rounded-lg bg-emerald-500 text-white"
              >
                📥
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4 pb-1">
          <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
            {[
              { id: 'all', label: 'All Students', count: students.length },
              { id: 'active', label: 'Active', count: students.filter(s => s.status === 'Active').length },
              { id: 'inactive', label: 'Inactive', count: students.filter(s => s.status === 'Inactive').length },
              { id: 'probation', label: 'Probation', count: students.filter(s => s.status === 'Probation').length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                }`}
              >
                {tab.label}
                <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                  activeTab === tab.id 
                    ? 'bg-white text-indigo-500' 
                    : 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-400'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 shadow-sm">
          <div className="space-y-3">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                🔍 Search Students
              </label>
              <input
                type="text"
                placeholder="Search by name, roll number, or class..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Class Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  📚 Class
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                >
                  <option value="">All Classes</option>
                  {classes.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  📊 Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                >
                  <option value="">All Status</option>
                  {statusOptions.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedClass('');
                  setSelectedStatus('');
                }}
                className="p-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                🗑️ Clear
              </button>
              <button
                onClick={fetchStudents}
                className="p-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2 bg-indigo-500 text-white shadow-sm"
              >
                🔄 Refresh
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="p-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {students.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Students</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {students.filter(s => s.status === 'Active').length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Active</div>
          </div>
        </div>

        {loading ? (
          // Skeleton loader for quick visual feedback
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/4 mx-auto animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm animate-pulse h-28" />
              ))}
            </div>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="text-4xl mb-3">👨‍🎓</div>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">No students found</p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  setQuery('');
                  setSelectedClass('');
                  setSelectedStatus('');
                }}
                className="px-4 py-2 bg-indigo-500 text-white rounded-lg text-sm"
              >
                Clear Filters
              </button>
              <button
                onClick={() => {
                  // Add sample student to quickly populate the UI
                  const newStudent = {
                    id: Date.now(),
                    name: 'New Student',
                    rollNumber: `S${Math.floor(Math.random()*900+100)}`,
                    class: 'S1',
                    email: 'new.student@student.edu',
                    phone: '+250700000000',
                    status: 'Active',
                    attendance: 100,
                    parentName: 'Parent Name',
                    parentContact: '+250700000001',
                    joinDate: new Date().toISOString(),
                    address: 'Address'
                  };
                  setStudents(prev => [newStudent, ...prev]);
                }}
                className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm"
              >
                Add Sample Student
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Mobile View */}
            <div className="md:hidden space-y-3">
              {filteredStudents.map(student => (
                <MobileStudentCard key={student.id} student={student} />
              ))}
            </div>

            {/* Desktop View */}
            <div className="hidden md:block bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                      <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Student</th>
                      <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Class</th>
                      <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Status</th>
                      <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Attendance</th>
                      <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Contact</th>
                      <th className="text-left p-4 font-semibold text-gray-900 dark:text-white">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map(student => (
                      <tr key={student.id} className="border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="p-4">
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-white">
                              {student.name}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              #{student.rollNumber}
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {student.class}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
                            {student.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className={`font-bold ${getAttendanceColor(student.attendance)}`}>
                            {student.attendance}%
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {student.phone}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {student.email}
                          </div>
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => openStudentDetails(student)}
                            className="px-3 py-1 bg-indigo-500 text-white rounded-lg text-sm hover:bg-indigo-600"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Student Details Modal */}
      {showStudentModal && <StudentDetailsModal />}

      {/* Floating Action Button */}
      {isMobile && (
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full shadow-lg flex items-center justify-center text-white text-xl"
        >
          {showFilters ? '✕' : '🔍'}
        </button>
      )}
    </div>
  );
};

export default StudentsPage;