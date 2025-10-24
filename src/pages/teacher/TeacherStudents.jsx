import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

const TeacherStudents = ({ classes }) => {
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  // Filter students based on search query
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(s => 
      s.name?.toLowerCase().includes(q) || 
      s.roll_number?.toLowerCase().includes(q) || 
      s.card_id?.toLowerCase().includes(q)
    );
  }, [students, query]);

  useEffect(() => {
    if (selectedClass) {
      fetchStudents();
    }
  }, [selectedClass]);

  const resolveClassId = (sel) => {
    if (!sel) return null;
    const byId = classes.find(c => String(c.id) === String(sel));
    if (byId) return byId.id;
    const byName = classes.find(c => c.name === sel);
    if (byName) return byName.id;
    return sel;
  };

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const classId = resolveClassId(selectedClass);
      const response = await fetch(`${API_BASE}/students/${classId}`);
      if (!response.ok) {
        // Read response body (if any) to give better debugging info
        let bodyText = '';
        try {
          bodyText = await response.text();
        } catch {
          bodyText = '<no body>';
        }
        const msg = `HTTP ${response.status}: ${bodyText}`;
        throw new Error(msg);
      }
      const data = await response.json();
      setStudents(data);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError(`Failed to load students from backend (${err.message})`);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="space-y-6">
    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Student Management</h1>

        <div className="theme-bg-card rounded-xl shadow-md p-4 md:p-6">
  <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Select Class</h2>
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full md:w-64 p-3 border theme-border-primary rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Choose a class</option>
          {classes.map(cls => (
            <option key={cls.id} value={cls.id}>
              {cls.name} ({cls.level})
            </option>
          ))}
        </select>
      </div>

      {selectedClass && (
  <div className="theme-bg-card rounded-xl shadow-md p-4 md:p-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mb-4">
              <div className="text-red-700 dark:text-red-200">{error}</div>
            </div>
          )}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Students - {classes.find(c => c.id == selectedClass)?.name}
                <span className="text-sm font-normal text-gray-600 dark:text-gray-300 ml-2">
                  ({filtered.length}/{students.length} students)
                </span>
              </h2>
            </div>
            <div className="w-full md:w-72 flex items-center gap-2">
              <input
                type="search"
                placeholder="Search by name, roll or card ID"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full p-3 border theme-border-primary rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 font-sans focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => setQuery('')}
                title="Clear search"
                className="px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
              >
                ✖
              </button>
              <button
                onClick={() => {
                  // export filtered students as CSV
                  const rows = [['Name','Roll','Class','Card'], ...filtered.map(s=>[s.name||s.student_name, s.roll_number, s.cls || s.class_name, s.card_id])]
                  const csv = rows.map(r=>r.map(v=>`"${String(v||'').replace(/"/g,'""')}"`).join(',')).join('\n')
                  const blob = new Blob([csv], { type: 'text/csv' })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `students-${Date.now()}.csv`
                  a.click()
                  URL.revokeObjectURL(url)
                }}
                title="Export visible students"
                className="px-3 py-2 rounded-lg bg-emerald-500 text-white"
              >
                ⤓
              </button>
            </div>
          </div>
          
          {loading ? (
            <p className="text-center py-4">Loading students...</p>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(student => (
                <div key={student.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white dark:bg-gray-800">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/20 rounded-full flex items-center justify-center">
                      <span className="text-emerald-700 dark:text-emerald-200 font-semibold">
                        {(student.name || student.student_name || '').split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 dark:text-gray-100">{student.name || student.student_name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Roll: {student.roll_number}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">Card: {student.card_id}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No students found for this class</p>
          )}
        </div>
      )}
    </div>
  );
};

export default TeacherStudents;