import React, { useState, useEffect, useRef } from 'react';
import Timer from '../common/Timer';
import StudentAttendance from './StudentAttendance';
import { saveAttendanceRecord } from '../../services/offlineStorage';
import { useNetwork } from '../../hooks/useNetwork';

const AttendanceSession = ({ 
  selectedClass, 
  students, 
  onSessionEnd,
  setAttendanceRecords 
}) => {
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [currentAttendances, setCurrentAttendances] = useState({});
  const [livyStatus, setLivyStatus] = useState('inactive');
  const { isOnline } = useNetwork();
  const livyWellRef = useRef(null);

  // Initialize Livy Well AI
  useEffect(() => {
    if (sessionStarted && !livyWellRef.current) {
      livyWellRef.current = new LivyWellAI({
        mode: 'attendance',
        onPresenceDetected: handleLivyPresenceDetection,
        offlineCapable: true,
      });
    }
    return () => {
      if (livyWellRef.current) {
        livyWellRef.current.disconnect();
        livyWellRef.current = null;
      }
    };
  }, [sessionStarted]);

  const startSession = () => {
    const newSessionId = Date.now().toString();
    setSessionId(newSessionId);
    setSessionStarted(true);
    
    // Initialize all students as absent
    const initialAttendance = {};
    students[selectedClass]?.forEach(student => {
      initialAttendance[student.id] = 'absent';
    });
    setCurrentAttendances(initialAttendance);
  };

  const handleLivyPresenceDetection = (detectionData) => {
    const { studentId, isPresent } = detectionData;
    if (studentId && currentAttendances.hasOwnProperty(studentId)) {
      markAttendance(studentId, isPresent ? 'present' : 'absent');
    }
  };

  const handleTimeUp = async (sessionId) => {
    // Save attendance records when time is up
    const sessionRecord = {
      sessionId,
      class: selectedClass,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      attendances: currentAttendances,
      synced: isOnline
    };
    
    try {
      // Save to IndexedDB first
      await saveAttendanceRecord(sessionRecord);
      
      // Update state
      setAttendanceRecords(prev => [...prev, sessionRecord]);
      setSessionStarted(false);
      
      // Clean up Livy Well
      if (livyWellRef.current) {
        livyWellRef.current.disconnect();
        livyWellRef.current = null;
      }
      
      onSessionEnd(sessionRecord);
    } catch (error) {
      console.error('Error saving attendance record:', error);
      // Show error message to user
      alert('Error saving attendance. Data will be synced when online.');
    }
  };

  const markAttendance = (studentId, status) => {
    setCurrentAttendances(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      {!sessionStarted ? (
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-4">Start Attendance Session for {selectedClass}</h2>
          <p className="text-gray-600 mb-4">Students will have 2 minutes to mark their attendance</p>
          <div className="mb-4">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
              isOnline ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
            }`}>
              <span className={`w-2 h-2 rounded-full mr-2 ${
                isOnline ? 'bg-green-500' : 'bg-amber-500'
              }`}></span>
              {isOnline ? 'Online Mode' : 'Offline Mode'}
            </span>
          </div>
          <button
            onClick={startSession}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold"
          >
            Start Attendance Session (2 minutes)
          </button>
        </div>
      ) : (
        <div>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-semibold">Attendance Session - {selectedClass}</h2>
              <div className="flex items-center mt-2 space-x-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                  isOnline ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  <span className={`w-2 h-2 rounded-full mr-2 ${
                    isOnline ? 'bg-green-500' : 'bg-amber-500'
                  }`}></span>
                  {isOnline ? 'Online Mode' : 'Offline Mode'}
                </span>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                  livyStatus === 'active' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  <span className={`w-2 h-2 rounded-full mr-2 ${
                    livyStatus === 'active' ? 'bg-blue-500' : 'bg-gray-500'
                  }`}></span>
                  Livy Well AI: {livyStatus === 'active' ? 'Active' : 'Initializing...'}
                </span>
              </div>
            </div>
            <Timer 
              duration={120} // 2 minutes in seconds
              onTimeUp={handleTimeUp}
              sessionId={sessionId}
            />
          </div>
          
          <StudentAttendance
            students={students[selectedClass] || []}
            currentAttendances={currentAttendances}
            onMarkAttendance={markAttendance}
            livyEnabled={livyStatus === 'active'}
          />
        </div>
      )}
    </div>
  );
};

export default AttendanceSession;