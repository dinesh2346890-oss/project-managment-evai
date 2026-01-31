import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  LayoutDashboard, FolderKanban, Users, CalendarDays, 
  Clock, Bell, StickyNote, Settings, Plus, ChevronDown, 
  ChevronRight, CheckCircle2, Circle, MoreVertical, 
  Sun, Moon, LogOut, Search, Trash2, UserPlus, Lock, Mail, User, X, Menu, Shield, CheckSquare, BarChart, Calendar, FileText, Edit, Pause, Play, Send, Copy
} from 'lucide-react';
import { 
  BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, onAuthStateChanged,
  updateProfile, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut
} from 'firebase/auth';
import { 
  getFirestore, collection, addDoc, query, onSnapshot, 
  doc, updateDoc, deleteDoc, serverTimestamp, orderBy,
  getDocs, where, getDoc // <--- Add getDoc here
} from 'firebase/firestore';
import './index.css'


// --- Firebase Configuration (Local) ---
console.log('Environment variables:', {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
});


// This ID separates your data in the database. 
// You can keep it as 'default-app' or name it 'project-nexus'.
const appId = 'projectmanagement-62ee8';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: "AIzaSyDjzcWfEONLqfuIGlgeJvyBKJgLdxlOBv8",
  authDomain: "projectmanagement-62ee8.firebaseapp.com",
  projectId: "projectmanagement-62ee8",
  storageBucket: "projectmanagement-62ee8.firebasestorage.app",
  messagingSenderId: "446186489287",
  appId: "1:446186489287:web:f8c89ba2660f85112d45e2",
  measurementId: "G-1RVB8JZLL4"
};


const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

console.log('Firebase app initialized:', app);
console.log('Auth instance:', auth);
console.log('Firestore instance:', db);
console.log('Using appId:', appId);

// --- Mock Data for Initial Seeding (if needed) ---


// --- Components ---

// 1. Reusable UI Components
const Card = ({ children, className = "" }) => (
  <div className={`bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-orange-100 dark:border-orange-900/30 transition-all duration-300 hover:shadow-xl hover:border-orange-200 dark:hover:border-orange-800/50 hover:-translate-y-1 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = "primary", className = "", icon: Icon, type = "button", disabled = false }) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 hover:from-orange-500 hover:via-orange-600 hover:to-orange-700 text-white shadow-[0_0_20px_rgba(249,115,22,0.5)] hover:shadow-[0_0_30px_rgba(249,115,22,0.8)] transition-all duration-300",
    secondary: "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-red-500/30",
    ghost: "text-slate-500 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-slate-800",
    glow: "bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/30 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-700 shadow-[0_0_15px_rgba(249,115,22,0.3)] hover:shadow-[0_0_25px_rgba(249,115,22,0.5)] transition-all duration-300"
  };

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
};

const Input = ({ label, icon: Icon, ...props }) => (
  <div className="flex flex-col gap-1 mb-3">
    {label && <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">{label}</label>}
    <div className="relative">
      {Icon && <Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-400" />}
      <input 
        className={`w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-slate-800 dark:text-slate-100 placeholder-orange-300 ${Icon ? 'pl-10' : ''}`}
        {...props}
      />
    </div>
  </div>
);

const TextArea = ({ label, icon: Icon, ...props }) => (
  <div className="flex flex-col gap-1 mb-3">
    {label && <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">{label}</label>}
    <div className="relative">
      {Icon && <Icon size={18} className="absolute left-3 top-3 text-orange-400" />}
      <textarea 
        className={`w-full p-3 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-slate-800 dark:text-slate-100 placeholder-orange-300 resize-y min-h-[100px] ${Icon ? 'pl-10' : ''}`}
        {...props}
      />
    </div>
  </div>
);



// 2. Login Selection Component
const LoginSelection = ({ onAdminLogin, onMemberLogin }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Shield className="text-white" size={40} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Evai Management System</h1>
          <p className="text-slate-600 dark:text-slate-400">Choose your login type</p>
        </div>
        
        <div className="space-y-4">
          <Button 
            variant="primary" 
            onClick={onAdminLogin}
            className="w-full py-3 text-lg"
            icon={Shield}
          >
            Admin Login
          </Button>
          
          <Button 
            variant="secondary" 
            onClick={onMemberLogin}
            className="w-full py-3 text-lg"
            icon={Users}
          >
            Member Login
          </Button>
        </div>
        
        <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>Member: Use your email credentials</p>
        </div>
      </Card>
    </div>
  );
};

// 3. Admin Login Component
const AdminLogin = ({ onLogin, credentials, setCredentials }) => {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        setTimeout(async () => {
            const success = await onLogin(credentials.username, credentials.password);
            if (!success) {
                setError('Invalid admin credentials');
            }
            setLoading(false);
        }, 1000);
    };
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
            <Card className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Shield className="text-white" size={40} />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Admin Login</h2>
                    <p className="text-slate-600 dark:text-slate-400">Enter administrator credentials</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Input 
                        label="Username"
                        icon={User}
                        type="text"
                        placeholder="Enter admin username"
                        value={credentials.username}
                        onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                        required
                    />
                    
                    <Input 
                        label="Password"
                        icon={Lock}
                        type="password"
                        placeholder="Enter admin password"
                        value={credentials.password}
                        onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                        required
                    />
                    
                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}
                    
                    <Button 
                        type="submit" 
                        disabled={loading}
                        className="w-full py-3 text-lg"
                    >
                        {loading ? 'Signing in...' : 'Sign In as Admin'}
                    </Button>
                </form>
                
                <div className="mt-6 text-center">
                    <button 
                        onClick={() => window.location.reload()}
                        className="text-orange-600 hover:text-orange-700 text-sm font-medium"
                    >
                        ← Back to Login Selection
                    </button>
                </div>
            </Card>
        </div>
    );
};

// 4. Member Login Component
const MemberLogin = ({ onLoginSuccess, team }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const inputId = email.trim(); // This is the Employee ID entered by user
      
      if (isSignUp) {
        // Create user with email and password
        const userCredential = await createUserWithEmailAndPassword(auth, inputId, password || 'demo123');
        const fullName = `${firstName} ${lastName}`;
        
        await updateProfile(userCredential.user, { displayName: fullName });
        
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), {
            firstName: firstName,
            lastName: lastName,
            fullName: fullName,
            role: 'Member', 
            status: 'Pending',
            avatar: fullName.substring(0, 2).toUpperCase(),
            email: inputId,
            contact: contact,
            uid: userCredential.user.uid,
            password: password || 'demo123', // Store password for admin visibility
            createdAt: serverTimestamp()
        });
        
        await signOut(auth);
        alert('Registration successful! Please wait for admin approval.');
        setLoading(false);
        return;

      } else {
        // --- FIXED LOGIN LOGIC STARTS HERE ---
        
        // Try direct database query first
        try {
          // 1. Direct Database Query: Find the user with this Employee ID
          const teamRef = collection(db, 'artifacts', appId, 'public', 'data', 'team');
          const q = query(teamRef, where("employeeId", "==", inputId));
          const querySnapshot = await getDocs(q);

          // 2. Check if user exists
          if (querySnapshot.empty) {
            setError('Employee ID not found. Please check your ID.');
            setLoading(false);
            return;
          }

          // 3. Get the user data (Email is needed for Firebase Auth)
          const teamMemberDoc = querySnapshot.docs[0];
          const teamMember = teamMemberDoc.data();

          if (!teamMember.email) {
             setError('System Error: This Employee ID has no linked email.');
             setLoading(false);
             return;
          }

          // 4. Sign in using the retrieved EMAIL and the password
          const userCredential = await signInWithEmailAndPassword(auth, teamMember.email, password || 'demo123');
          
          // 5. Update Firebase profile with user's name from team data
          if (teamMember.name || teamMember.fullName) {
            await updateProfile(userCredential.user, { 
              displayName: teamMember.name || teamMember.fullName 
            });
            console.log('✅ Updated user profile with name:', teamMember.name || teamMember.fullName);
          }
          
          // 6. Proceed with success check
          const loginSuccess = onLoginSuccess(userCredential.user);
          if (!loginSuccess) {
            setLoading(false);
            return;
          }
          
        } catch (permissionError) {
          // Fallback: Try using the team prop if direct query fails
          console.log('Direct query failed, trying fallback method...');
          
          if (!team || team.length === 0) {
            setError('Team data not loaded. Please refresh the page and try again.');
            setLoading(false);
            return;
          }
          
          const teamMember = team.find(member => member.employeeId === inputId);
          
          if (!teamMember) {
            setError('Employee ID not found in team data. Please check your ID.');
            setLoading(false);
            return;
          }
          
          if (!teamMember.email) {
            setError('System Error: This Employee ID has no linked email.');
            setLoading(false);
            return;
          }
          
          const userCredential = await signInWithEmailAndPassword(auth, teamMember.email, password || 'demo123');
          
          // Update Firebase profile with user's name from team data
          if (teamMember.name || teamMember.fullName) {
            await updateProfile(userCredential.user, { 
              displayName: teamMember.name || teamMember.fullName 
            });
            console.log('✅ Updated user profile with name (fallback):', teamMember.name || teamMember.fullName);
          }
          
          const loginSuccess = onLoginSuccess(userCredential.user);
          if (!loginSuccess) {
            setLoading(false);
            return;
          }
        }
      }

    } catch (err) {
      console.error('Login error details:', err);
      
      // Handle specific Firebase permission errors
      if (err.code === 'permission-denied') {
        setError('Database access denied. Please check Firebase security rules or contact admin.');
      } else if (err.code === 'unavailable') {
        setError('Database connection failed. Please check your internet connection.');
      } else {
        setError(err.message || "Authentication failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Users className="text-white" size={40} />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">
            {isSignUp ? 'Create Account' : 'Employee Login'}
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            {isSignUp ? 'Join the team' : 'Login with your Employee ID'}
          </p>
        </div>
        
        <form onSubmit={handleAuth} className="space-y-4">
          {isSignUp && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="First Name"
                  icon={User}
                  type="text"
                  placeholder="Enter your first name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
                
                <Input 
                  label="Last Name"
                  icon={User}
                  type="text"
                  placeholder="Enter your last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
              
              <Input 
                label="Contact Number"
                icon={Mail}
                type="tel"
                placeholder="Enter your contact number"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                required
              />
            </>
          )}
          
          <Input 
            label={isSignUp ? "Email" : "Employee ID"}
            icon={isSignUp ? Mail : User}
            type="text"
            placeholder={isSignUp ? "Enter your email address" : "Enter your Employee ID (e.g., DOE1001)"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <Input 
            label="Password"
            icon={Lock}
            type="password"
            placeholder="Enter password (optional)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
              {error}
              {error.includes('Team data not loaded') && (
                <div className="mt-3 space-y-2">
                  <button 
                    onClick={async () => {
                      console.log('🔧 Manual team data creation triggered...');
                      try {
                        // Create sample team data directly
                        const sampleMembers = [
                          {
                            name: 'RT User',
                            email: 'rt@company.com',
                            employeeId: 'RT9182',
                            role: 'Member',
                            level: 'L2',
                            status: 'Active',
                            avatar: 'RT',
                            uid: 'sample-user-4'
                          }
                        ];
                        
                        for (const member of sampleMembers) {
                          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), member);
                          console.log('✅ Created team member:', member.name);
                        }
                        
                        setError('Team data created! Please try logging in again in 5 seconds.');
                        setTimeout(() => {
                          window.location.reload();
                        }, 5000);
                      } catch (err) {
                        console.error('❌ Manual creation failed:', err);
                        setError('Manual team data creation failed: ' + err.message);
                      }
                    }}
                    className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors mr-2"
                  >
                    Create Team Data
                  </button>
                  <button 
                    onClick={() => {
                      console.log('Current team state:', team);
                      console.log('Team length:', team.length);
                      console.log('Team data:', team);
                      setError(`Debug: Team has ${team.length} members. Check console for details.`);
                    }}
                    className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                  >
                    Debug Team State
                  </button>
                </div>
              )}
            </div>
          )}
          
          <Button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 text-lg"
          >
            {loading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Login with Employee ID')}
          </Button>
        </form>
        
        <div className="mt-6 text-center">
          <button 
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-orange-600 hover:text-orange-700 text-sm font-medium mb-3 block"
          >
            {isSignUp ? 'Already have Employee ID? Login' : "Don't have Employee ID? Register"}
          </button>
          
          <button 
            onClick={() => window.location.reload()}
            className="text-orange-600 hover:text-orange-700 text-sm font-medium"
          >
            ← Back to Login Selection
          </button>
        </div>
      </Card>
    </div>
  );
};

// Gantt Chart View Component
const GanttChartView = ({ projects, tasks, team }) => {
  // Process data for Gantt chart
  const ganttData = useMemo(() => {
    const data = [];
    
    projects.forEach(project => {
      const projectTasks = tasks.filter(task => task.projectId === project.id);
      
      // Add project as main task
      const projectStart = projectTasks.length > 0 
        ? new Date(Math.min(...projectTasks.map(task => new Date(task.createdAt || Date.now()))))
        : new Date(project.createdAt || Date.now());
      
      const projectEnd = projectTasks.length > 0
        ? new Date(Math.max(...projectTasks.map(task => {
            if (task.status === 'Completed' && task.completedAt) return new Date(task.completedAt);
            return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now for incomplete tasks
          })))
        : new Date(projectStart.getTime() + 60 * 24 * 60 * 60 * 1000); // 60 days duration for projects without tasks
      
      data.push({
        id: project.id,
        name: project.title,
        type: 'project',
        start: projectStart,
        end: projectEnd,
        progress: project.progress || 0,
        status: project.status,
        color: '#F97316' // Orange for projects
      });
      
      // Add tasks as sub-items
      projectTasks.forEach((task, index) => {
        const taskStart = new Date(task.createdAt || Date.now());
        const taskEnd = task.status === 'Completed' && task.completedAt 
          ? new Date(task.completedAt)
          : new Date(taskStart.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 days default duration
        
        // Handle multiple possible status values
        let progress = 0;
        let color = '#EF4444'; // Default red
        
        if (task.status === 'Completed' || task.status === 'Done') {
          progress = 100;
          color = '#10B981'; // Green
        } else if (task.status === 'In Progress') {
          progress = 50;
          color = '#F59E0B'; // Orange
        } else if (task.status === 'Approval Awaiting') {
          progress = 75;
          color = '#EAB308'; // Yellow
        } else if (task.status === 'To Do') {
          progress = 0;
          color = '#EF4444'; // Red
        }
        
        data.push({
          id: task.id,
          name: task.title,
          type: 'task',
          parent: project.id,
          start: taskStart,
          end: taskEnd,
          progress: progress,
          status: task.status,
          assignedTo: task.assignedTo,
          color: color
        });
        console.log(`🔍 Task: ${task.title}, Status: "${task.status}", Progress: ${progress}%`);
      });
    });
    
    return data.sort((a, b) => a.start - b.start);
  }, [projects, tasks]);

  // Calculate date range for the chart
  const dateRange = useMemo(() => {
    if (ganttData.length === 0) return { start: new Date(), end: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) };
    
    const start = new Date(Math.min(...ganttData.map(item => item.start)));
    const end = new Date(Math.max(...ganttData.map(item => item.end)));
    
    // Add padding
    start.setDate(start.getDate() - 7);
    end.setDate(end.getDate() + 7);
    
    return { start, end };
  }, [ganttData]);

  // Generate date headers
  const dateHeaders = useMemo(() => {
    const headers = [];
    const current = new Date(dateRange.start);
    
    while (current <= dateRange.end) {
      headers.push(new Date(current));
      current.setDate(current.getDate() + 7); // Weekly headers
    }
    
    return headers;
  }, [dateRange]);

  // Calculate position and width for each task bar
  const getTaskStyle = (item) => {
    const totalDays = (dateRange.end - dateRange.start) / (24 * 60 * 60 * 1000);
    const startOffset = (item.start - dateRange.start) / (24 * 60 * 60 * 1000);
    const duration = (item.end - item.start) / (24 * 60 * 60 * 1000);
    
    const left = (startOffset / totalDays) * 100;
    const width = (duration / totalDays) * 100;
    
    return {
      left: `${left}%`,
      width: `${width}%`,
      backgroundColor: item.color,
      opacity: item.type === 'task' ? 0.8 : 1
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Project Gantt Chart</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Visual timeline of projects and tasks</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-orange-500 rounded"></div>
            <span className="text-slate-600 dark:text-slate-400">Projects</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span className="text-slate-600 dark:text-slate-400">Completed</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-amber-500 rounded"></div>
            <span className="text-slate-600 dark:text-slate-400">In Progress</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span className="text-slate-600 dark:text-slate-400">To Do</span>
          </div>
        </div>
      </div>

      {/* Gantt Chart */}
      <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
        <div className="overflow-x-auto">
          <div className="min-w-[1200px]">
            {/* Timeline Header */}
            <div className="mb-4">
              <div className="flex border-b-2 border-slate-200 dark:border-slate-700">
                <div className="w-64 flex-shrink-0 p-3 bg-slate-50 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-sm text-slate-700 dark:text-slate-300">Timeline</div>
                </div>
                <div className="flex-1 flex">
                  {dateHeaders.map((date, index) => (
                    <div key={index} className="flex-1 min-w-[100px] border-r border-slate-200 dark:border-slate-700 last:border-r-0">
                      <div className="p-2 text-center bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Week {Math.ceil((date - dateRange.start) / (7 * 24 * 60 * 60 * 1000))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Gantt Grid */}
            <div className="relative">
              {/* Grid Lines */}
              <div className="absolute inset-0 flex">
                <div className="w-64 flex-shrink-0"></div>
                <div className="flex-1 flex">
                  {dateHeaders.map((_, index) => (
                    <div key={index} className="flex-1 border-r border-slate-100 dark:border-slate-800 last:border-r-0"></div>
                  ))}
                </div>
              </div>

              {/* Task Rows */}
              <div className="space-y-1">
                {ganttData.map((item) => (
                  <div key={item.id} className="flex border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <div className="w-64 flex-shrink-0 p-3 border-r border-slate-200 dark:border-slate-700">
                      <div className="flex items-start gap-2">
                        <div className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${
                          item.type === 'project' ? 'bg-orange-500' : 
                          item.status === 'Done' ? 'bg-green-500' : 
                          item.status === 'In Progress' ? 'bg-amber-500' : 'bg-red-500'
                        }`}></div>
                        <div className="flex-1 min-w-0">
                          <div className={`text-sm font-medium truncate ${
                            item.type === 'project' ? 'text-slate-800 dark:text-white font-bold' : 'text-slate-600 dark:text-slate-400'
                          }`}>
                            {item.name}
                          </div>
                          {item.type === 'task' && (
                            <div className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                              {item.assignedTo && `👤 ${item.assignedTo}`}
                              {item.status && ` • ${item.status}`}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 relative h-16 flex items-center">
                      {/* Timeline Background */}
                      <div className="absolute inset-0 flex">
                        {dateHeaders.map((_, index) => (
                          <div key={index} className="flex-1 border-r border-slate-50 dark:border-slate-800 last:border-r-0"></div>
                        ))}
                      </div>
                      
                      {/* Task Bar */}
                      <div
                        className={`absolute h-8 rounded-lg flex items-center px-3 shadow-sm border ${
                          item.type === 'project' 
                            ? 'bg-gradient-to-r from-orange-400 to-orange-500 border-orange-600' 
                            : item.status === 'Done'
                            ? 'bg-gradient-to-r from-green-400 to-green-500 border-green-600'
                            : item.status === 'In Progress'
                            ? 'bg-gradient-to-r from-amber-400 to-amber-500 border-amber-600'
                            : 'bg-gradient-to-r from-red-400 to-red-500 border-red-600'
                        }`}
                        style={getTaskStyle(item)}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs text-white font-medium truncate">
                            {item.type === 'project' ? '📊' : '📝'}
                          </span>
                          <span className="text-xs text-white font-bold">
                            {item.progress}%
                          </span>
                        </div>
                        
                        {/* Progress Indicator */}
                        <div 
                          className="absolute bottom-0 left-0 h-1 bg-white bg-opacity-50 rounded-b-lg"
                          style={{ width: `${item.progress}%` }}
                        ></div>
                        
                        {/* Milestone marker for completed tasks */}
                        {item.status === 'Completed' && (
                          <div className="absolute -right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 bg-green-600 rounded-full border-2 border-white shadow-md">
                            <div className="w-full h-full bg-green-400 rounded-full animate-pulse"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {ganttData.length === 0 && (
              <div className="text-center py-16">
                <Calendar size={64} className="mx-auto mb-6 text-slate-300" />
                <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-400 mb-2">No Timeline Data</h3>
                <p className="text-slate-500 dark:text-slate-500 mb-4">Create projects and tasks to see your Gantt chart</p>
                <div className="flex justify-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-500 rounded"></div>
                    <span className="text-slate-600 dark:text-slate-400">Projects</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded"></div>
                    <span className="text-slate-600 dark:text-slate-400">Completed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-amber-500 rounded"></div>
                    <span className="text-slate-600 dark:text-slate-400">In Progress</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded"></div>
                    <span className="text-slate-600 dark:text-slate-400">To Do</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">Total Projects</div>
          <div className="text-2xl font-bold text-orange-500">{projects.length}</div>
        </Card>
        <Card className="p-4 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">Total Tasks</div>
          <div className="text-2xl font-bold text-blue-500">{tasks.length}</div>
        </Card>
        <Card className="p-4 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">Completed Tasks</div>
          <div className="text-2xl font-bold text-green-500">{tasks.filter(t => t.status === 'Completed').length}</div>
        </Card>
        <Card className="p-4 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">In Progress</div>
          <div className="text-2xl font-bold text-amber-500">{tasks.filter(t => t.status === 'In Progress').length}</div>
        </Card>
      </div>
    </div>
  );
};

// Member Profile View Component
const MemberProfileView = ({ user, team }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    phone: '',
    department: '',
    location: '',
    skills: '',
    reportingTo: '',
    bio: ''
  });

  // Find current user's team data
  const currentUserTeamData = team.find(member => member.uid === user?.uid || member.email === user?.email);

  // Initialize profile data with existing team data
  useEffect(() => {
    if (currentUserTeamData) {
      setProfileData({
        phone: currentUserTeamData.phone || '',
        department: currentUserTeamData.department || '',
        location: currentUserTeamData.location || '',
        skills: currentUserTeamData.skills || '',
        reportingTo: currentUserTeamData.reportingTo || '',
        bio: currentUserTeamData.bio || ''
      });
    }
  }, [currentUserTeamData]);

  const handleSave = async () => {
    if (!currentUserTeamData) return;

    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', currentUserTeamData.id), {
        ...profileData,
        updatedAt: serverTimestamp()
      });
      setIsEditing(false);
      // Show success message
      alert('Profile updated successfully! Changes will be reflected in the team page.');
      console.log('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile. Please try again.');
    }
  };

  const handleCancel = () => {
    // Reset to original data
    if (currentUserTeamData) {
      setProfileData({
        phone: currentUserTeamData.phone || '',
        department: currentUserTeamData.department || '',
        location: currentUserTeamData.location || '',
        skills: currentUserTeamData.skills || '',
        reportingTo: currentUserTeamData.reportingTo || '',
        bio: currentUserTeamData.bio || ''
      });
    }
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white">My Profile</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Manage your personal information and preferences</p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
          >
            <Edit size={16} />
            Edit Profile
          </button>
        )}
      </div>

      {/* Profile Card */}
      <Card className="p-8 border-2 border-orange-100 dark:border-orange-900/30">
        {/* Profile Header */}
        <div className="flex items-center gap-6 mb-8 p-6 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
            {currentUserTeamData?.avatar || (user?.displayName || user?.email || 'U').substring(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
              {user?.displayName || currentUserTeamData?.name || 'User'}
            </h3>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-1">
              {currentUserTeamData?.role || 'Team Member'}
            </p>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentUserTeamData?.status === 'Active' 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400'
              }`}>
                {currentUserTeamData?.status || 'Active'}
              </span>
              {currentUserTeamData?.level && (
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  Level: {currentUserTeamData.level}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="space-y-6">
          {/* Basic Information */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <User size={18} className="text-orange-500" />
              Basic Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Email</p>
                <p className="text-sm font-medium text-slate-800 dark:text-white">{user?.email}</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Display Name</p>
                <p className="text-sm font-medium text-slate-800 dark:text-white">{user?.displayName || 'Not set'}</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Employee ID</p>
                <p className="text-sm font-medium text-slate-800 dark:text-white">
                  {currentUserTeamData?.employeeId || 'Not assigned'}
                </p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Level</p>
                <p className="text-sm font-medium text-slate-800 dark:text-white">
                  {currentUserTeamData?.level || 'Not assigned'}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Mail size={18} className="text-orange-500" />
              Contact Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Phone</p>
                {isEditing ? (
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-2 py-1"
                    placeholder="+91 XXXXX XXXXX"
                  />
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    {profileData.phone || '+91 XXXXX XXXXX'}
                  </p>
                )}
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Location</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={profileData.location}
                    onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                    className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-2 py-1"
                    placeholder="City, Country"
                  />
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    {profileData.location || 'Not specified'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <StickyNote size={18} className="text-orange-500" />
              Professional Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Department</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={profileData.department}
                    onChange={(e) => setProfileData({...profileData, department: e.target.value})}
                    className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-2 py-1"
                    placeholder="Engineering, Design, etc."
                  />
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    {profileData.department || 'Not specified'}
                  </p>
                )}
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Reporting To</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={profileData.reportingTo}
                    onChange={(e) => setProfileData({...profileData, reportingTo: e.target.value})}
                    className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-2 py-1"
                    placeholder="Manager name"
                  />
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    {profileData.reportingTo || 'Not specified'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Skills */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Settings size={18} className="text-orange-500" />
              Skills
            </h4>
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              {isEditing ? (
                <textarea
                  value={profileData.skills}
                  onChange={(e) => setProfileData({...profileData, skills: e.target.value})}
                  className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-3 py-2 min-h-[80px]"
                  placeholder="React, JavaScript, Node.js, etc."
                />
              ) : (
                <p className="text-sm font-medium text-slate-800 dark:text-white">
                  {profileData.skills || 'No skills specified'}
                </p>
              )}
            </div>
          </div>

          {/* Bio */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <FileText size={18} className="text-orange-500" />
              Bio
            </h4>
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              {isEditing ? (
                <textarea
                  value={profileData.bio}
                  onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                  className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-3 py-2 min-h-[120px]"
                  placeholder="Tell us about yourself..."
                />
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {profileData.bio || `Experienced ${currentUserTeamData?.role?.toLowerCase() || 'team member'} with a passion for delivering high-quality work.`}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} />
                Save Changes
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2"
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

// 3. Main Application Component
export default function ProjectNexus() {
  const [user, setUser] = useState(null);
  const [appReady, setAppReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(true); // Track auth state loading
  const [loginType, setLoginType] = useState('selection'); // 'selection', 'admin', 'member'
  const [activeTab, setActiveTab] = useState(() => {
    // Get saved tab from localStorage, default to 'dashboard'
    return localStorage.getItem('activeTab') || 'dashboard';
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Default to light mode, but allow system preference detection if needed
    return false;
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({ username: '', password: '' });
  const [dataLoading, setDataLoading] = useState(true);

  // Global State for Data
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [team, setTeam] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);

  // --- Auth & Data Fetching ---
  useEffect(() => {
    // Ensure light mode is default on app load
    document.documentElement.classList.remove('dark');
    
    const initAuth = async () => {
        // Remove automatic anonymous sign-in to avoid admin-restricted-operation error
        // Let users sign in explicitly through the auth form
    };
    initAuth();

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
       if (currentUser) {
         setUser(currentUser);
         setAppReady(true);
         
         // Check if this is the admin user
         if (currentUser.email === 'admin@evai.com' || currentUser.displayName === 'Administrator') {
           setIsAdminAuthenticated(true);
           console.log('✅ Admin user detected on page load');
         }
       } else {
         setUser(null);
         setAppReady(false);
         setIsAdminAuthenticated(false);
       }
       setAuthLoading(false); // Auth check complete
    });
    return () => unsubscribeAuth();
  }, []);

  // Auto-redirect to admin tab when admin is authenticated
  useEffect(() => {
    if (isAdminAuthenticated && user) {
      setActiveTab('admin');
      console.log('🔄 Auto-redirected to admin tab');
    }
  }, [isAdminAuthenticated, user]);

  // Function to update existing team members with firstName
  const updateExistingMembersWithFirstName = async (teamData) => {
    const membersNeedingUpdate = teamData.filter(member => 
      !member.firstName && (member.name || member.fullName)
    );
    
    if (membersNeedingUpdate.length === 0) {
      console.log('✅ All members already have firstName');
      return;
    }
    
    console.log(`🔄 Updating ${membersNeedingUpdate.length} members with firstName...`);
    
    for (const member of membersNeedingUpdate) {
      try {
        const nameToUse = member.name || member.fullName || '';
        const firstName = nameToUse.split(' ')[0]; // Get first word as firstName
        
        if (firstName) {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', member.id), {
            firstName: firstName
          });
          console.log(`✅ Updated ${member.email} with firstName: ${firstName}`);
        }
      } catch (error) {
        console.error(`❌ Failed to update ${member.email}:`, error);
      }
    }
    
    console.log('✅ Finished updating members with firstName');
  };

  // Load team data immediately (independent of auth state)
  useEffect(() => {
    const qTeam = query(collection(db, 'artifacts', appId, 'public', 'data', 'team'));
    const unsubTeam = onSnapshot(qTeam, (snap) => {
      const teamData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      console.log('🔄 Team data updated:', teamData.length, 'members');
      setTeam(teamData);
      
      // Update existing members with firstName
      updateExistingMembersWithFirstName(teamData);
    }, (error) => {
      console.error('Error loading team:', error);
    });

    return () => unsubTeam();
  }, []);

  // Data Sync Effect (for other data, starts after auth)
  useEffect(() => {
    if (!user || !appReady) return;

    // Defer state update to avoid synchronous setState in effect
    if (dataLoading !== true) {
      setTimeout(() => setDataLoading(true), 0);
    }
    
    let loadedCollections = 0;
    const totalCollections = 4; // Reduced to 4 since team loads separately

    const checkAllLoaded = () => {
      loadedCollections++;
      if (loadedCollections === totalCollections) {
        setDataLoading(false);
      }
    };

    const qProjects = query(collection(db, 'artifacts', appId, 'public', 'data', 'projects'));
    const unsubProjects = onSnapshot(qProjects, (snap) => {
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      checkAllLoaded();
    }, (error) => {
      console.error('Error loading projects:', error);
      checkAllLoaded();
    });

    const qTasks = query(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'));
    const unsubTasks = onSnapshot(qTasks, (snap) => {
      setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      checkAllLoaded();
    }, (error) => {
      console.error('Error loading tasks:', error);
      checkAllLoaded();
    });

    const qAttendance = query(collection(db, 'artifacts', appId, 'public', 'data', 'attendance'), orderBy('date', 'desc'));
    const unsubAttendance = onSnapshot(qAttendance, (snap) => {
      setAttendance(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      checkAllLoaded();
    }, (error) => {
      console.error('Error loading attendance:', error);
      checkAllLoaded();
    });

    const qLeaves = query(collection(db, 'artifacts', appId, 'public', 'data', 'leaves'), orderBy('createdAt', 'desc'));
    const unsubLeaves = onSnapshot(qLeaves, (snap) => {
      setLeaves(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      checkAllLoaded();
    }, (error) => {
      console.error('Error loading leaves:', error);
      checkAllLoaded();
    });

    // Add timeout fallback to prevent infinite loading
    const timeoutId = setTimeout(() => {
      console.warn('Data loading timeout - proceeding anyway');
      setDataLoading(false);
      
      // Create some initial data if database is empty
      if (projects.length === 0 && tasks.length === 0 && team.length === 0) {
        console.log('Creating initial sample data...');
        createInitialSampleData();
      }
    }, 10000); // 10 seconds timeout

    return () => { 
      unsubProjects(); 
      unsubTasks(); 
      unsubAttendance(); 
      unsubLeaves(); 
      clearTimeout(timeoutId);
    };
    }, [user, appReady, dataLoading]);

  const handleAdminLogin = async (username, password) => {
    // Default admin credentials - you can change these
    const validUsername = 'Evaitechnologies';
    const validPassword = 'Evai@2025';
    
    if (username === validUsername && password === validPassword) {
      try {
        // Create admin user in Firebase Auth if not exists
        const adminEmail = 'admin@evai.com';
        let userCredential;
        
        try {
          userCredential = await createUserWithEmailAndPassword(auth, adminEmail, validPassword);
          await updateProfile(userCredential.user, { 
            displayName: 'Administrator',
            photoURL: null
          });
          
          // Create admin user in database
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), {
            uid: userCredential.user.uid,
            name: 'Administrator',
            fullName: 'Administrator',
            email: adminEmail,
            role: 'Admin',
            level: 'L5',
            status: 'Active',
            employeeId: 'ADMIN001',
            avatar: 'AD',
            password: validPassword, // Store admin password for visibility
            verifiedAt: serverTimestamp(),
            verifiedBy: 'System',
            levelAssignedAt: serverTimestamp(),
            levelAssignedBy: 'System',
            createdAt: serverTimestamp(),
            createdBy: 'System'
          });
          
          console.log('✅ Admin user created in Firebase Auth and database');
        } catch (error) {
          // User might already exist, try to sign in
          if (error.code === 'auth/email-already-in-use') {
            userCredential = await signInWithEmailAndPassword(auth, adminEmail, validPassword);
            console.log('✅ Admin user signed in (already exists)');
          } else {
            throw error;
          }
        }
        
        setIsAdminAuthenticated(true);
        setAppReady(true);
        setLoginType('selection');
        setAdminCredentials({ username: '', password: '' });
        return true;
        
      } catch (error) {
        console.error('❌ Admin login error:', error);
        
        // Fallback: create mock user without Firebase
        const mockAdminUser = {
          uid: 'admin-uid',
          displayName: 'Administrator',
          email: 'admin@evai.com',
          photoURL: null
        };
        
        setUser(mockAdminUser);
        setIsAdminAuthenticated(true);
        setAppReady(true);
        setLoginType('selection');
        setAdminCredentials({ username: '', password: '' });
        return true;
      }
    }
    return false;
  };

  const handleMemberLoginSuccess = (user) => {
    // Check if user exists in team
    const teamMember = team.find(member => member.uid === user.uid);
    console.log('🔍 Login check for user:', user.displayName);
    console.log('🔍 Found team member:', teamMember);
    
    if (!teamMember) {
      alert('Your account was not found. Please contact admin.');
      // Force return and prevent any further execution
      return false;
    }
    
    console.log('🔍 User status:', teamMember.status);
    console.log('🔍 User employeeId:', teamMember.employeeId);
    console.log('🔍 User level:', teamMember.level);
    
    // Check if user is pending approval
    if (teamMember.status === 'Pending') {
      alert('Your account is pending admin approval. Please wait for admin to create your employee ID and approve your account.');
      // Force return and prevent any further execution
      return false;
    }
    
    // Check if user has employee ID
    if (!teamMember.employeeId) {
      alert('Your employee ID has not been created yet. Please contact admin.');
      // Force return and prevent any further execution
      return false;
    }
    
    // Check if user is active
    if (teamMember.status !== 'Active') {
      alert('Your account is not active. Please contact admin.');
      // Force return and prevent any further execution
      return false;
    }
    
    // All checks passed - allow login
    console.log('✅ All checks passed, allowing login');
    setUser(user);
    setAppReady(true);
    setLoginType('selection'); // Reset to selection for next login
    return true; // Explicitly return true for success
  };

  const createTestDataForUser = async (user) => {
    const userName = user?.displayName || '';
    
    console.log('createTestDataForUser called for:', userName);
    console.log('Current projects count:', projects.length);
    console.log('Current tasks count:', tasks.length);
    
    // Create test data for admin users or if no data exists
    const isAdmin = isAdminAuthenticated;
    const hasNoData = projects.length === 0 && tasks.length === 0;
    
    if (isAdmin || hasNoData) {
      // Check if user already has assigned projects or tasks
      const hasExistingData = projects.some(project => 
        tasks.some(task => 
          task.projectId === project.id && 
          task.assignedTo === userName
        )
      );
      
      console.log('Has existing data for user:', hasExistingData);
      
      // Only create test data if user has no existing assigned projects/tasks
      if (!hasExistingData) {
        console.log('Creating test data for user...');
        
        try {
          // Create a test project
          const projectRef = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'projects'), {
            title: `Test Project for ${userName}`,
            description: 'A sample project to test functionality',
            status: 'Active',
            progress: 25,
            priority: 'Medium',
            deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
            projectHead: userName, // Set the user as project head
            createdAt: serverTimestamp(),
            createdBy: user.uid,
            teamMembers: [],
            started: false
          });
          
          console.log('Created project with ID:', projectRef.id);
          
          // Create test tasks assigned to user
          const task1Ref = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'), {
            projectId: projectRef.id,
            title: 'Sample Task',
            assignedTo: userName,
            priority: 'Medium',
            status: 'To Do',
            subtasks: [],
            createdAt: serverTimestamp()
          });
          
          const task2Ref = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'), {
            projectId: projectRef.id,
            title: 'Another Task',
            assignedTo: userName,
            priority: 'High',
            status: 'In Progress',
            subtasks: [],
            createdAt: serverTimestamp()
          });
          
          console.log('Created tasks with IDs:', task1Ref.id, task2Ref.id);
          console.log('Test data created successfully for user');
        } catch (error) {
          console.error('Error creating test data:', error);
        }
      } else {
        console.log('User already has assigned data, skipping test data creation');
      }
    } else {
      console.log('User is not admin and data exists, skipping test data creation');
    }
  };

  const _seedTeam = async () => {
    // INITIAL_TEAM is not defined - this function needs to be implemented with actual team data
    console.log('seedTeam function called but INITIAL_TEAM is not defined');
  };

  const createInitialSampleData = async () => {
    try {
      console.log('Creating initial sample data...');
      
      // Create sample team member
      const teamMember = {
        name: user?.displayName || 'Demo User',
        role: isAdminAuthenticated ? 'Admin' : 'Member',
        avatar: (user?.displayName || 'DU').substring(0, 2).toUpperCase(),
        email: user?.email || 'demo@example.com',
        uid: user?.uid || 'demo-uid',
        status: 'Active',
        createdAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), teamMember);
      
      // Create sample project
      const sampleProject = {
        title: 'Welcome Project',
        description: 'A sample project to get you started',
        status: 'Active',
        progress: 0,
        priority: 'Medium',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        projectHead: user?.displayName || 'Demo User',
        createdAt: serverTimestamp(),
        createdBy: user?.uid || 'demo-uid',
        teamMembers: [],
        started: false
      };
      
      const projectRef = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'projects'), sampleProject);
      
      // Create sample task
      const sampleTask = {
        projectId: projectRef.id,
        title: 'Get started with Project Nexus',
        assignedTo: user?.displayName || 'Demo User',
        priority: 'Medium',
        status: 'To Do',
        subtasks: [],
        createdAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'), sampleTask);
      
      console.log('✅ Initial sample data created successfully');
    } catch (error) {
      console.error('❌ Error creating initial sample data:', error);
    }
  };

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  // Save activeTab to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  // Calculate and update project progress based on tasks
  const calculateAndUpdateProjectProgress = useCallback(async () => {
    try {
      console.log('🔄 Calculating project progress...');
      console.log('📊 Total tasks available:', tasks.length);
      
      if (!projects || projects.length === 0) {
        console.log('No projects found');
        return;
      }

      for (const project of projects) {
        const projectTasks = tasks.filter(task => task.projectId === project.id);
        
        if (projectTasks.length === 0) {
          continue;
        }

        let totalItems = 0;
        let completedItems = 0;

        projectTasks.forEach(task => {
          // Count main task
          totalItems++;
          if (task.status === 'Done' || task.status === 'Completed') {
            completedItems++;
          }

          // Count subtasks
          if (task.subtasks && task.subtasks.length > 0) {
            task.subtasks.forEach(subtask => {
              totalItems++;
              if (subtask.done) {
                completedItems++;
              }
            });
          }
        });

        const progress = Math.round((completedItems / totalItems) * 100);
        
        // Update project progress in Firestore
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', project.id), {
          progress: progress
        });
      }
      
      console.log('✅ Project progress calculation completed');
    } catch (error) {
      console.error('❌ Error calculating project progress:', error);
    }
  }, [projects, tasks]);

  const navigationTabs = isAdminAuthenticated ? [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'analytics', label: 'Analytics', icon: BarChart },
    { id: 'gantt', label: 'Gantt Chart', icon: Calendar },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'leaves', label: 'Leave Mgmt', icon: CalendarDays },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'admin', label: 'Admin', icon: Shield },
    { id: 'notes', label: 'Notes', icon: StickyNote },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] : [
    { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'My Projects', icon: FolderKanban },
    { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
    { id: 'leaves', label: 'Leave Mgmt', icon: CalendarDays },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'notes', label: 'Notes', icon: StickyNote },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Show loading screen while checking auth state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg animate-pulse">
            <Users className="text-white" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Checking authentication...</h2>
          <p className="text-slate-600 dark:text-slate-400">Please wait while we verify your session</p>
        </div>
      </div>
    );
  }

  // Login Flow Rendering
  if (!appReady) {
    if (loginType === 'selection') {
      return <LoginSelection 
        onAdminLogin={() => setLoginType('admin')} 
        onMemberLogin={() => setLoginType('member')} 
      />;
    } else if (loginType === 'admin') {
      return <AdminLogin 
        onLogin={handleAdminLogin} 
        credentials={adminCredentials} 
        setCredentials={setAdminCredentials} 
      />;
    } else if (loginType === 'member') {
      return <MemberLogin onLoginSuccess={handleMemberLoginSuccess} team={team} />;
    } else {
      // Fallback to login selection if loginType is invalid
      return <LoginSelection 
        onAdminLogin={() => setLoginType('admin')} 
        onMemberLogin={() => setLoginType('member')} 
      />;
    }
  }

  // Show loading screen while data is loading
  if (dataLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg animate-pulse">
            <Users className="text-white" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Loading your workspace...</h2>
          <p className="text-slate-600 dark:text-slate-400">Preparing your personalized dashboard</p>
          <div className="mt-4 text-xs text-slate-500">
            <p>User: {user?.displayName || 'Loading...'}</p>
            <p>App Ready: {appReady ? 'Yes' : 'No'}</p>
            <p>Projects: {projects.length}</p>
            <p>Tasks: {tasks.length}</p>
            <p>Team: {team.length}</p>
          </div>
          <button 
            onClick={() => setDataLoading(false)}
            className="mt-4 px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 text-sm"
          >
            Skip Loading (Debug)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-full overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-slate-800 dark:text-slate-100 transition-colors duration-300 font-sans`}>
      <aside className={`${sidebarOpen ? 'w-64 sm:w-64' : 'w-16 sm:w-20'} bg-gradient-to-b from-white to-orange-50 dark:from-slate-950 dark:to-slate-900 border-r border-orange-100 dark:border-orange-900/30 flex flex-col transition-all duration-300 z-20 shadow-xl fixed sm:relative h-full z-30 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'}`}>
        <div className="h-20 flex items-center justify-center border-b border-orange-100 dark:border-orange-900/50">
           <div className={`flex items-center gap-3 ${!sidebarOpen && 'justify-center'}`}>
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 shadow-[0_0_20px_rgba(249,115,22,0.7)] flex items-center justify-center text-white font-bold text-lg sm:text-xl animate-pulse">E</div>
              {sidebarOpen && <span className="text-lg sm:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-orange-600">Evai</span>}
           </div>
        </div>

        <nav className="flex-1 py-4 sm:py-6 px-2 sm:px-3 space-y-1 sm:space-y-2 overflow-y-auto">
          {navigationTabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-3 rounded-lg sm:rounded-xl transition-all duration-200 group relative overflow-hidden ${activeTab === item.id ? 'bg-gradient-to-r from-orange-100 to-orange-50 dark:from-orange-900/20 dark:to-orange-900/10 text-orange-600 dark:text-orange-400 shadow-lg shadow-orange-500/20 border border-orange-200 dark:border-orange-800' : 'text-slate-500 dark:text-slate-400 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 dark:hover:from-slate-800 dark:hover:to-orange-900/20'}`}
            >
              {activeTab === item.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-400 to-orange-600 rounded-r-full animate-pulse" />}
              <item.icon size={16} className={`${activeTab === item.id ? 'text-orange-500' : ''} group-hover:text-orange-500 transition-colors`} />
              {sidebarOpen && <span className="font-medium text-xs sm:text-sm">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-3 sm:p-4 border-t border-orange-100 dark:border-orange-900/50">
           <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/20 text-slate-500 hover:text-orange-500 transition-colors">
              {sidebarOpen ? <ChevronDown className="rotate-90" /> : <ChevronRight />}
           </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        <header className="h-16 sm:h-20 px-4 sm:px-8 flex items-center justify-between bg-gradient-to-r from-white/90 to-orange-50/90 dark:from-slate-900/90 dark:to-orange-900/20 backdrop-blur-md border-b border-orange-100 dark:border-orange-900/30 z-10 shadow-lg">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="sm:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/20 text-slate-500 hover:text-orange-500 transition-colors"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h2 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">{navigationTabs.find(i => i.id === activeTab)?.label}</h2>
              <p className="text-xs sm:text-sm text-orange-500 dark:text-orange-400 hidden sm:block font-medium">Welcome back, {user?.displayName || 'User'}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-gradient-to-r from-orange-100 to-orange-50 dark:from-orange-900/30 dark:to-orange-800/30 text-orange-600 dark:text-orange-400 hover:scale-105 transition-transform shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40">
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-orange-400 to-orange-500 text-white border-2 border-orange-300 dark:border-orange-600 flex items-center justify-center font-bold shadow-lg shadow-orange-500/30 text-sm sm:text-base">
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <button onClick={() => { setAppReady(false); }} className="text-slate-400 hover:text-red-500 transition-colors hover:scale-110 hidden sm:block" title="Logout"><LogOut size={20} /></button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
           {activeTab === 'dashboard' && <DashboardView projects={projects} tasks={tasks} team={team} user={user} isAdminAuthenticated={isAdminAuthenticated} onCreateTestData={() => createTestDataForUser(user)} onUpdateProgress={calculateAndUpdateProjectProgress} />}
           {activeTab === 'projects' && <ProjectsView projects={projects} tasks={tasks} team={team} user={user} isAdminAuthenticated={isAdminAuthenticated} onUpdateProgress={calculateAndUpdateProjectProgress} />}
           {activeTab === 'tasks' && <MyTasksView projects={projects} tasks={tasks} team={team} user={user} onUpdateProgress={calculateAndUpdateProjectProgress} />}
           {activeTab === 'analytics' && <AnalyticsView projects={projects} tasks={tasks} team={team} />}
           {activeTab === 'gantt' && <GanttChartView projects={projects} tasks={tasks} team={team} />}
           {activeTab === 'team' && <TeamView team={team} tasks={tasks} isAdminAuthenticated={isAdminAuthenticated} />}
           {activeTab === 'leaves' && <LeaveView user={user} leaves={leaves} />}
           {activeTab === 'attendance' && <AttendanceView attendance={attendance} user={user} />}
           {activeTab === 'profile' && <MemberProfileView user={user} team={team} />}
           {activeTab === 'admin' && (
             isAdminAuthenticated ? 
             <AdminView team={team} leaves={leaves} attendance={attendance} projects={projects} tasks={tasks} user={user} onAdminLogout={async () => {
               await signOut(auth);
               setIsAdminAuthenticated(false);
               setUser(null);
               setAppReady(false);
             }} /> :
             <AdminLogin onLogin={handleAdminLogin} credentials={adminCredentials} setCredentials={setAdminCredentials} />
           )}
           {activeTab === 'notes' && <NotesView user={user} />}
           {activeTab === 'settings' && <SettingsView isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} onLogout={() => setAppReady(false)} />}
        </div>
      </main>
    </div>
  );
}

// --- Sub-Views ---

const AnalyticsView = ({ projects, tasks, team }) => {
  const [timeRange, setTimeRange] = useState('all');
  const [_selectedProject, _setSelectedProject] = useState(null);

  // Calculate project progress dynamically including subtasks
  const calculateProjectProgress = (projectId) => {
    const projectTasks = tasks.filter(task => task.projectId === projectId);
    
    if (projectTasks.length === 0) {
      return 0;
    }

    let totalItems = 0;
    let completedItems = 0;

    projectTasks.forEach(task => {
      // Count main task
      totalItems++;
      if (task.status === 'Done' || task.status === 'Completed') {
        completedItems++;
      }

      // Count subtasks
      if (task.subtasks && task.subtasks.length > 0) {
        task.subtasks.forEach(subtask => {
          totalItems++;
          if (subtask.done) {
            completedItems++;
          }
        });
      }
    });

    const progress = Math.round((completedItems / totalItems) * 100);
    return progress;
  };

  // Calculate analytics data - move useMemo to top to avoid hook order issues
  const analyticsData = useMemo(() => {
    // Error boundary - check if data exists inside useMemo
    if (!projects || !tasks || !team) {
      return {
        projectStats: { total: 0, active: 0, completed: 0, onHold: 0, totalProgress: 0 },
        taskStats: { total: 0, completed: 0, inProgress: 0, todo: 0 },
        teamStats: { total: 0, active: 0 },
        productivityData: [],
        projectDistribution: []
      };
    }
    
    console.log('AnalyticsView - Calculating analytics data...');
    
    try {
      // Ensure we have arrays to work with
      const projectsArray = Array.isArray(projects) ? projects : [];
      const tasksArray = Array.isArray(tasks) ? tasks : [];
      const teamArray = Array.isArray(team) ? team : [];
      
      // Project statistics
      const projectStats = {
        total: projectsArray.length,
        active: projectsArray.filter(p => p.status === 'Active').length,
        completed: projectsArray.filter(p => p.status === 'Completed').length,
        onHold: projectsArray.filter(p => p.status === 'On Hold').length,
        totalProgress: projectsArray.length > 0 ? projectsArray.reduce((sum, p) => sum + (p.progress || 0), 0) / projectsArray.length : 0
      };

      // Task statistics
      const taskStats = {
        total: tasksArray.length,
        todo: tasksArray.filter(t => t.status === 'To Do').length,
        inProgress: tasksArray.filter(t => t.status === 'In Progress').length,
        readyForApproval: tasksArray.filter(t => t.status === 'Approval Awaiting').length,
        completed: tasksArray.filter(t => t.status === 'Completed').length
      };

      // Priority distribution
      const priorityData = [
        { name: 'High', value: tasksArray.filter(t => t.priority === 'High').length, color: '#EF4444' },
        { name: 'Medium', value: tasksArray.filter(t => t.priority === 'Medium').length, color: '#F59E0B' },
        { name: 'Low', value: tasksArray.filter(t => t.priority === 'Low').length, color: '#10B981' }
      ];

      // Project progress data
      const projectProgressData = projectsArray.map(project => ({
        name: project.title ? (project.title.length > 15 ? project.title.substring(0, 15) + '...' : project.title) : 'Untitled Project',
        progress: calculateProjectProgress(project.id),
        status: project.status || 'Unknown',
        tasks: tasksArray.filter(t => t.projectId === project.id).length
      }));

      // Team performance data - comprehensive individual performance
      const teamPerformance = teamArray.map(member => {
        const memberName = member.name || 'Unknown Member';
        
        // Get all tasks assigned to this member (main tasks)
        const memberMainTasks = tasksArray.filter(t => t.assignedTo === memberName);
        
        // Get all subtasks assigned to this member
        const memberSubtasks = [];
        tasksArray.forEach(task => {
          if (task.subtasks) {
            const subtasksForMember = task.subtasks.filter(st => st.assignedTo === memberName);
            memberSubtasks.push(...subtasksForMember);
          }
        });
        
        // Calculate main task performance
        const completedMainTasks = memberMainTasks.filter(t => t.status === 'Completed');
        const inProgressMainTasks = memberMainTasks.filter(t => t.status === 'In Progress');
        const todoMainTasks = memberMainTasks.filter(t => t.status === 'To Do');
        
        // Calculate subtask performance
        const completedSubtasks = memberSubtasks.filter(st => st.status === 'Completed' || st.done === true);
        const inProgressSubtasks = memberSubtasks.filter(st => st.status === 'In Progress');
        const todoSubtasks = memberSubtasks.filter(st => st.status === 'To Do' || (!st.status && !st.done));
        
        // Total tasks (main + subtasks)
        const totalTasks = memberMainTasks.length + memberSubtasks.length;
        const totalCompleted = completedMainTasks.length + completedSubtasks.length;
        const totalInProgress = inProgressMainTasks.length + inProgressSubtasks.length;
        const totalTodo = todoMainTasks.length + todoSubtasks.length;
        
        // Calculate efficiency
        const efficiency = totalTasks > 0 ? (totalCompleted / totalTasks * 100).toFixed(1) : 0;
        
        return {
          name: memberName,
          // Main task stats
          mainTasks: {
            total: memberMainTasks.length,
            completed: completedMainTasks.length,
            inProgress: inProgressMainTasks.length,
            todo: todoMainTasks.length
          },
          // Subtask stats
          subtasks: {
            total: memberSubtasks.length,
            completed: completedSubtasks.length,
            inProgress: inProgressSubtasks.length,
            todo: todoSubtasks.length
          },
          // Overall performance
          total: totalTasks,
          completed: totalCompleted,
          inProgress: totalInProgress,
          todo: totalTodo,
          efficiency: parseFloat(efficiency),
          completionRate: parseFloat(efficiency) // For backward compatibility
        };
      }).filter(member => member.total > 0);

      console.log('AnalyticsView - Data calculated:', { 
        projectStats, 
        taskStats, 
        priorityDataCount: priorityData.length,
        projectProgressCount: projectProgressData.length,
        teamPerformanceCount: teamPerformance.length
      });

      return {
        projectStats,
        taskStats,
        priorityData,
        projectProgressData,
        teamPerformance
      };
    } catch (error) {
      console.error('AnalyticsView - Error calculating data:', error);
      return {
        projectStats: { total: 0, active: 0, completed: 0, onHold: 0, totalProgress: 0 },
        taskStats: { total: 0, todo: 0, inProgress: 0, readyForApproval: 0, completed: 0 },
        priorityData: [
          { name: 'High', value: 0, color: '#EF4444' },
          { name: 'Medium', value: 0, color: '#F59E0B' },
          { name: 'Low', value: 0, color: '#10B981' }
        ],
        projectProgressData: [],
        teamPerformance: []
      };
    }
  }, [projects, tasks, team]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Analytics Dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400">Comprehensive insights into project performance and team productivity</p>
        </div>
        <div className="flex gap-3">
          <select 
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="365">Last Year</option>
          </select>
        </div>
      </div>

      {/* Stats Cards Section - Using same layout as Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Projects" value={analyticsData.projectStats.total} icon={FolderKanban} color="orange" />
        <StatsCard title="Total Tasks" value={analyticsData.taskStats.total} icon={CheckSquare} color="red" />
        <StatsCard title="Team Members" value={team.length} icon={Users} color="blue" />
        <StatsCard title="Avg Progress" value={`${analyticsData.projectStats.totalProgress.toFixed(1)}%`} icon={BarChart} color="green" />
      </div>

      {/* Charts Section - Using same layout as Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 min-h-[400px]">
        <Card className="xl:col-span-2 p-6 flex flex-col border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Project Progress Overview</h3>
            <div className="text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full">All Projects</div>
          </div>
          <div className="flex-1 w-full min-h-0">
            {analyticsData.projectProgressData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={analyticsData.projectProgressData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#F97316" />
                  <XAxis dataKey="name" stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} cursor={{fill: 'transparent'}}/>
                  <Bar dataKey="progress" fill="url(#orangeGradient)" radius={[4, 4, 0, 0]} barSize={40} />
                  <defs>
                    <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F97316" stopOpacity={1}/>
                      <stop offset="100%" stopColor="#EA580C" stopOpacity={0.8}/>
                    </linearGradient>
                  </defs>
                </RechartsBarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                <div className="text-center">
                  <BarChart size={48} className="mx-auto mb-4 text-slate-300" />
                  <p>No project data available</p>
                </div>
              </div>
            )}
          </div>
        </Card>
        
        <Card className="p-6 flex flex-col border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Task Priority</h3>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
            {analyticsData.priorityData.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={analyticsData.priorityData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" cx="50%" cy="50%">
                    {analyticsData.priorityData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <RechartsTooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                <div className="text-center">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-slate-400 text-xl">📊</span>
                  </div>
                  <p>No priority data available</p>
                </div>
              </div>
            )}
          </div>
          <div className="text-center mt-4 text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-4 py-2 rounded-full">
            {analyticsData.taskStats.total} Total Tasks
          </div>
        </Card>
      </div>

      {/* Additional Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Individual Performance</h3>
            <div className="text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full">Efficiency %</div>
          </div>
          {analyticsData.teamPerformance.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <RechartsBarChart data={analyticsData.teamPerformance} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#F97316" />
                  <XAxis type="number" stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} width={80} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                    formatter={(value, name) => {
                      if (name === 'efficiency') return [`${value}%`, 'Efficiency'];
                      if (name === 'completed') return [value, 'Completed'];
                      if (name === 'total') return [value, 'Total Tasks'];
                      return [value, name];
                    }}
                  />
                  <Bar dataKey="efficiency" fill="#10B981" radius={[0, 4, 4, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {analyticsData.teamPerformance.slice(0, 3).map((member, index) => (
                  <div key={index} className="flex items-center justify-between text-sm p-2 bg-slate-50 dark:bg-slate-800 rounded">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{member.name}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-slate-500">
                        {member.completed}/{member.total} tasks
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        member.efficiency >= 80 ? 'bg-green-100 text-green-600' :
                        member.efficiency >= 60 ? 'bg-yellow-100 text-yellow-600' :
                        'bg-red-100 text-red-600'
                      }`}>
                        {member.efficiency}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">
              <div className="text-center">
                <Users size={48} className="mx-auto mb-4 text-slate-300" />
                <p>No individual performance data available</p>
              </div>
            </div>
          )}
        </Card>

        <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Task Status Breakdown</h3>
          </div>
          {analyticsData.taskStats.total > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-orange-500 rounded"></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">To Do</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-slate-800 dark:text-white">{analyticsData.taskStats.todo}</span>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full" 
                      style={{ width: `${(analyticsData.taskStats.todo / analyticsData.taskStats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">In Progress</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-slate-800 dark:text-white">{analyticsData.taskStats.inProgress}</span>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${(analyticsData.taskStats.inProgress / analyticsData.taskStats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Approval Awaiting</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-slate-800 dark:text-white">{analyticsData.taskStats.readyForApproval}</span>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full" 
                      style={{ width: `${(analyticsData.taskStats.readyForApproval / analyticsData.taskStats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Completed</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-slate-800 dark:text-white">{analyticsData.taskStats.completed}</span>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${(analyticsData.taskStats.completed / analyticsData.taskStats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">
              <div className="text-center">
                <CheckSquare size={48} className="mx-auto mb-4 text-slate-300" />
                <p>No task status data available</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Detailed Project Table */}
      <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
        <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent mb-4">Project Details</h3>
        {projects.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Project</th>
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Status</th>
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Progress</th>
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Tasks</th>
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Project Head</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(project => {
                  const projectTasks = tasks.filter(t => t.projectId === project.id);
                  const completedTasks = projectTasks.filter(t => t.status === 'Completed');
                  
                  return (
                    <tr key={project.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td className="py-3">
                        <div>
                          <p className="font-medium text-slate-800 dark:text-white">{project.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{project.description?.substring(0, 50)}...</p>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          project.status === 'Active' ? 'bg-green-100 text-green-600' :
                          project.status === 'Completed' ? 'bg-blue-100 text-blue-600' :
                          'bg-red-100 text-red-600'
                        }`}>
                          {project.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                            <div 
                              className="bg-orange-500 h-2 rounded-full" 
                              style={{ width: `${calculateProjectProgress(project.id)}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-slate-600 dark:text-slate-400">{calculateProjectProgress(project.id)}%</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {completedTasks.length}/{projectTasks.length}
                        </span>
                      </td>
                      <td className="py-3">
                        {project.projectHead ? (
                          <span className="text-sm text-orange-600 dark:text-orange-400 font-medium">
                            {project.projectHead}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">Not assigned</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-slate-400">
            <div className="text-center">
              <FolderKanban size={48} className="mx-auto mb-4 text-slate-300" />
              <p>No projects available</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

const MyTasksView = ({ projects, tasks, team, user, onUpdateProgress }) => {
  const userName = user?.displayName || '';
  
  // Filter tasks assigned to the member (including subtasks)
  const memberTasks = tasks.filter(task => {
    const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
    const memberName = userName?.toString().trim().toLowerCase();
    const mainTaskMatches = taskAssigned === memberName;
    
    // Also include tasks where member has assigned subtasks
    const hasSubtaskAssignment = task.subtasks?.some(subtask => {
      const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
      return subtaskAssigned === memberName;
    });
    
    return mainTaskMatches || hasSubtaskAssignment;
  });

  // Group tasks by project
  const tasksByProject = memberTasks.reduce((acc, task) => {
    const project = projects.find(p => p.id === task.projectId);
    const projectName = project?.title || 'Unknown Project';
    if (!acc[projectName]) {
      acc[projectName] = {
        project: project,
        tasks: []
      };
    }
    acc[projectName].tasks.push(task);
    return acc;
  }, {});

  // Calculate task distribution statistics for each project
  const calculateProjectTaskStats = (projectTasks) => {
    let totalMainTasks = projectTasks.length;
    let totalSubtasks = 0;
    let pendingMainTasks = 0;
    let pendingSubtasks = 0;
    
    projectTasks.forEach(task => {
      // Count main tasks (excluding completed ones)
      if (task.status !== 'Completed') {
        pendingMainTasks++;
      }
      
      // Count subtasks
      if (task.subtasks && task.subtasks.length > 0) {
        totalSubtasks += task.subtasks.length;
        // Count pending subtasks (excluding completed ones)
        task.subtasks.forEach(subtask => {
          if (!subtask.done) {
            pendingSubtasks++;
          }
        });
      }
    });
    
    return {
      totalMainTasks,
      totalSubtasks,
      pendingMainTasks,
      pendingSubtasks,
      totalTasks: totalMainTasks + totalSubtasks,
      totalPending: pendingMainTasks + pendingSubtasks
    };
  };

  // Task status counts
  const taskStats = {
    total: memberTasks.length,
    todo: memberTasks.filter(t => t.status === 'To Do').length,
    inProgress: memberTasks.filter(t => t.status === 'In Progress').length,
    readyForApproval: memberTasks.filter(t => t.status === 'Approval Awaiting').length,
    completed: memberTasks.filter(t => t.status === 'Completed').length
  };


  // Update progress when tasks change
  useEffect(() => {
    if (tasks.length > 0 && onUpdateProgress) {
      onUpdateProgress();
    }
  }, [tasks.length, onUpdateProgress]);

  const handleStatusChange = async (taskId, newStatus) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId), { 
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    
    // Update project progress after task status change
    setTimeout(() => onUpdateProgress(), 500);
  };

  const updateSubtask = async (task, subtaskIndex, newStatus) => {
    const updatedSubtasks = [...(task.subtasks || [])];
    updatedSubtasks[subtaskIndex].done = newStatus;
    const doneCount = updatedSubtasks.filter(s => s.done).length;
    const isTaskDone = doneCount === updatedSubtasks.length && updatedSubtasks.length > 0;
    
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id), { 
      subtasks: updatedSubtasks, 
      status: isTaskDone ? 'Completed' : 'In Progress' 
    });
    
    // Update project progress after subtask change
    setTimeout(() => onUpdateProgress(), 500);
  };

  // Make updateSubtask globally available for TaskItem component
  window.updateSubtask = updateSubtask;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">My Tasks</h1>
        <p className="text-slate-600 dark:text-slate-400">All tasks assigned to you across all projects</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-slate-800 dark:text-white">{taskStats.total}</div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Total Tasks</div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-6 rounded-xl shadow-sm border border-orange-200 dark:border-orange-800">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{taskStats.todo}</div>
          <div className="text-sm text-orange-600 dark:text-orange-400">To Do</div>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl shadow-sm border border-blue-200 dark:border-blue-800">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{taskStats.inProgress}</div>
          <div className="text-sm text-blue-600 dark:text-blue-400">In Progress</div>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-xl shadow-sm border border-yellow-200 dark:border-yellow-800">
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{taskStats.readyForApproval}</div>
          <div className="text-sm text-yellow-600 dark:text-yellow-400">Approval Awaiting</div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-xl shadow-sm border border-green-200 dark:border-green-800">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">{taskStats.completed}</div>
          <div className="text-sm text-green-600 dark:text-green-400">Completed</div>
        </div>
      </div>

      {/* Tasks by Project */}
      {Object.keys(tasksByProject).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(tasksByProject).map(([projectName, projectData]) => (
            <Card key={projectName} className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <FolderKanban className="text-orange-500" size={20} />
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">{projectName}</h3>
                <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-full text-xs font-medium">
                  {projectData.tasks.length} tasks
                </span>
              </div>
              
              <div className="space-y-4">
                {projectData.tasks.map(task => {
                  const project = projects.find(p => p.id === task.projectId);
                  const _assignee = team.find(m => m.name === task.assignedTo);
                  const canChangeStatus = task.assignedTo === userName;
                  
                  return (
                    <Card key={task.id} className={`border-l-4 ${
                      task.status === 'Completed' ? 'border-l-green-500' :
                      task.status === 'Approval Awaiting' ? 'border-l-yellow-500' :
                      'border-l-orange-500'
                    }`}>
                      <div className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className={`font-semibold text-slate-800 dark:text-white mb-2 ${
                              task.status === 'Completed' ? 'line-through text-slate-400' : ''
                            }`}>
                              {task.title}
                            </h4>
                            
                            {/* Assignment Info */}
                            <div className="flex items-center gap-2 mb-2 text-xs text-slate-600 dark:text-slate-400">
                              <span className="font-medium">Assignment:</span>
                              <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-1 rounded">
                                {task.createdBy || 'Unknown'} → {task.assignedTo || 'Unassigned'}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-3 mb-3 text-xs text-slate-500">
                              <span className={`px-2 py-1 rounded-full font-medium ${
                                task.status === 'Completed' ? 'bg-green-100 text-green-600' :
                                task.status === 'Approval Awaiting' ? 'bg-yellow-100 text-yellow-600' :
                                task.status === 'In Progress' ? 'bg-blue-100 text-blue-600' :
                                task.status === 'To Do' ? 'bg-orange-100 text-orange-600' :
                                'bg-slate-100 text-slate-600'
                              }`}>
                                {task.status}
                              </span>
                              <span className={`px-2 py-1 rounded-full ${
                                task.priority === 'High' ? 'bg-red-100 text-red-600' :
                                task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                                'bg-green-100 text-green-600'
                              }`}>
                                {task.priority}
                              </span>
                              {project?.deadline && (
                                <span>Due: {new Date(project.deadline).toLocaleDateString()}</span>
                              )}
                            </div>

                            {/* Subtasks */}
                            {task.subtasks && task.subtasks.length > 0 && (
                              <div className="space-y-2 mb-3">
                                <div className="text-xs font-medium text-slate-600 dark:text-slate-400">Subtasks:</div>
                                {task.subtasks.map((subtask, idx) => {
                                  const subMember = team.find(m => m.name === subtask.assignedTo);
                                  const isMySubtask = subtask.assignedTo === userName;
                                  
                                  return (
                                    <div key={subtask.id} className="flex items-start justify-between bg-slate-50 dark:bg-slate-900/50 p-2 rounded">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          {isMySubtask && (
                                            <button 
                                              onClick={() => updateSubtask(task, idx, !subtask.done)}
                                              className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                                                subtask.done ? 'bg-orange-500 border-orange-500' : 'border-slate-300'
                                              }`}
                                            >
                                              {subtask.done && <CheckCircle2 size={12} className="text-white" />}
                                            </button>
                                          )}
                                          <span className={`text-sm ${subtask.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                            {subtask.title}
                                          </span>
                                        </div>
                                        
                                        {/* Subtask Assignment Info */}
                                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                                          <span className="font-medium">Assignment:</span>
                                          <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded">
                                            {subtask.createdBy || 'Unknown'} → {subtask.assignedTo || 'Unassigned'}
                                          </span>
                                        </div>
                                      </div>
                                      {subMember && (
                                        <div className="flex items-center gap-1 text-xs text-slate-400 ml-2">
                                          <div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[9px]">
                                            {subMember.avatar}
                                          </div>
                                          <span>{subMember.name.split(' ')[0]}</span>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Status Change Buttons */}
                            {canChangeStatus && (
                              <div className="flex gap-2">
                                {task.status === 'To Do' && (
                                  <button 
                                    onClick={() => handleStatusChange(task.id, 'In Progress')}
                                    className="text-xs bg-blue-100 text-blue-600 px-3 py-1 rounded hover:bg-blue-200 transition-colors"
                                  >
                                    Start Task
                                  </button>
                                )}
                                {task.status === 'In Progress' && (
                                  <button 
                                    onClick={() => handleStatusChange(task.id, 'Approval Awaiting')}
                                    className="text-xs bg-yellow-100 text-yellow-600 px-3 py-1 rounded hover:bg-yellow-200 transition-colors"
                                  >
                                    Mark Submit
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <CheckSquare size={48} className="mx-auto mb-4 text-slate-300" />
          <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-400 mb-2">No tasks assigned</h3>
          <p className="text-slate-500 dark:text-slate-500">You don't have any tasks assigned to you yet.</p>
        </div>
      )}
    </div>
  );
};

const DashboardView = ({ projects, tasks, team, user, isAdminAuthenticated, onUpdateProgress }) => {
  console.log('🎯 DashboardView rendering:', {
    projects: projects.length,
    tasks: tasks.length,
    team: team.length,
    user: user?.displayName,
    isAdminAuthenticated
  });
  
  // Filter data based on user role
  const isMember = !isAdminAuthenticated;
  const userName = user?.displayName || '';
  
  // Add level approval state
  const [levelApprovalModal, setLevelApprovalModal] = useState({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' });
  
  // Calculate pending approvals for admins
  const unverifiedMembers = team.filter(m => m.status === 'Invited' || m.status === 'Pending');
  
  // Employee ID generation functions (for admin dashboard)
  const [nextEmployeeId, setNextEmployeeId] = useState(1001);
  
  // Get next available ID number from database or calculate from existing team members
  const getNextEmployeeIdNumber = async () => {
    try {
      // Try to get the next ID from a dedicated collection
      const counterRef = doc(db, 'artifacts', appId, 'public', 'counters', 'employeeId');
      const counterDoc = await getDoc(counterRef);
      
      if (counterDoc.exists()) {
        const nextNumber = counterDoc.data().nextNumber;
        console.log('📊 Found next Employee ID number in database:', nextNumber);
        // Ensure we start from at least 1001
        return nextNumber >= 1001 ? nextNumber : 1001;
      } else {
        // If no counter exists, calculate from existing team members
        const existingIds = team
          .filter(member => member.employeeId)
          .map(member => {
            const match = member.employeeId.match(/(\d+)$/);
            return match ? parseInt(match[1]) : 0;
          })
          .filter(num => num > 0);
        
        const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 1000;
        const nextNumber = maxId >= 1001 ? maxId + 1 : 1001;
        
        // Save to database for persistence
        await setDoc(counterRef, {
          nextNumber: nextNumber,
          lastUpdated: serverTimestamp()
        });
        
        console.log('📊 Calculated next Employee ID number from existing members:', nextNumber);
        return nextNumber;
      }
    } catch (error) {
      console.warn('⚠️ Error getting Employee ID counter:', error);
      // Fallback to local calculation
      const existingIds = team
        .filter(member => member.employeeId)
        .map(member => {
          const match = member.employeeId.match(/(\d+)$/);
          return match ? parseInt(match[1]) : 0;
        })
        .filter(num => num > 0);
      
      const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 1000;
      return maxId >= 1001 ? maxId + 1 : 1001;
    }
  };
  
  // Generate employee ID based on lastName + sequential number
  const generateEmployeeId = async (lastName) => {
    const cleanLastName = lastName.toUpperCase().replace(/[^A-Z]/g, '');
    const nextNumber = await getNextEmployeeIdNumber();
    const employeeId = `${cleanLastName}${nextNumber}`;
    
    console.log(`🆔 Generating ID: ${cleanLastName} + ${nextNumber} = ${employeeId}`);
    
    // Update the counter in database for next time
    try {
      const counterRef = doc(db, 'artifacts', appId, 'public', 'counters', 'employeeId');
      await setDoc(counterRef, {
        nextNumber: nextNumber + 1,
        lastUpdated: serverTimestamp()
      });
      console.log(`💾 Updated counter to: ${nextNumber + 1}`);
    } catch (error) {
      console.warn('⚠️ Error updating Employee ID counter:', error);
    }
    
    return employeeId;
  };

  // REMOVED problematic useEffect that was overriding database counter
  // The database-based system should handle all ID generation

  const handleCreateEmployeeId = async (memberId) => {
    const member = team.find(m => m.id === memberId);
    if (!member || member.employeeId) return;
    
    const lastName = member.fullName?.split(' ').pop() || member.name?.split(' ').pop() || 'USER';
    const employeeId = await generateEmployeeId(lastName);
    
    console.log('🔧 Creating employee ID for member:', member.name || member.fullName);
    console.log('🔧 Before update - Status:', member.status, 'Employee ID:', member.employeeId);
    
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId), {
        employeeId: employeeId,
        // Don't change status - keep it as Pending
        // Don't set level - wait for approval
        idGeneratedAt: serverTimestamp(),
        idGeneratedBy: user.displayName
    });
    
    console.log('✅ Employee ID created (still pending approval):', employeeId);
  };

  const handleApproveMember = async (memberId) => {
    const member = team.find(m => m.id === memberId);
    if (member) {
      setLevelApprovalModal({
        isOpen: true,
        memberId: memberId,
        memberName: member.name || member.fullName,
        selectedLevel: 'L1'
      });
    }
  };

  const handleConfirmApproval = async () => {
    const { memberId, selectedLevel } = levelApprovalModal;
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId), {
      status: 'Active',
      verifiedAt: serverTimestamp(),
      verifiedBy: user.displayName,
      level: selectedLevel,
      levelAssignedAt: serverTimestamp(),
      levelAssignedBy: user.displayName
    });
    
    // Close modal
    setLevelApprovalModal({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' });
  };

  const handleRejectMember = async (memberId) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId));
  };
  
  // For members, filter projects where they are assigned via tasks or subtasks
  const memberProjects = isMember ? 
    projects.filter(project => {
      // Check if user is the project head
      // Match by email, name, or displayName since projectHead could be any of these
      const userDisplayName = user?.displayName?.toString().trim().toLowerCase() || '';
      const userEmail = user?.email?.toString().trim().toLowerCase() || '';
      const projectHead = project.projectHead?.toString().trim().toLowerCase() || '';
      
      const isProjectHead = projectHead === userDisplayName || 
                           projectHead === userEmail ||
                           projectHead === userName?.toString().trim().toLowerCase();
      
      // If user is project head, show the project even without tasks
      if (isProjectHead) {
        return true;
      }
      
      // Check if user has tasks assigned in this project OR created tasks in this project
      return tasks.some(task => {
        // Check main task assignment
        const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
        const taskCreatedBy = task.createdBy?.toString().trim().toLowerCase();
        const memberName = userName?.toString().trim().toLowerCase();
        const mainTaskMatches = taskAssigned === memberName;
        const createdTaskMatches = taskCreatedBy === memberName;
        
        // Check subtask assignments
        const hasSubtaskAssignment = task.subtasks?.some(subtask => {
          const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
          return subtaskAssigned === memberName;
        });
        
        return (mainTaskMatches || createdTaskMatches || hasSubtaskAssignment) && task.projectId === project.id;
      });
    }) : projects;
  
  // For members, filter only their assigned tasks (including tasks with assigned subtasks)
  const memberTasks = isMember ? 
    tasks.filter(task => {
      const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
      const memberName = userName?.toString().trim().toLowerCase();
      const mainTaskMatches = taskAssigned === memberName;
      
      // Also include tasks where member has assigned subtasks
      const hasSubtaskAssignment = task.subtasks?.some(subtask => {
        const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
        return subtaskAssigned === memberName;
      });
      
      return mainTaskMatches || hasSubtaskAssignment;
    }) : tasks;
  
  const activeProjects = memberProjects.filter(p => p.status !== 'Completed').length;
  const completedProjects = memberProjects.filter(p => p.status === 'Completed').length;
  const pendingTasks = memberTasks.filter(t => t.status !== 'Done' && t.status !== 'Completed').length;
  const projectStatusData = [{ name: 'Active', value: activeProjects, color: '#F97316' }, { name: 'Completed', value: completedProjects, color: '#22C55E' }];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">{isMember ? 'My Dashboard' : 'Dashboard'}</h1>
          <p className="text-slate-600 dark:text-slate-400">{isMember ? 'Your personal project and task overview' : 'Complete overview of all projects and tasks'}</p>
        </div>
        {!isMember && (
          <button 
            onClick={onUpdateProgress}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
          >
            <BarChart size={16} />
            Update Progress
          </button>
        )}
      </div>
      
      {/* Stats Cards Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title={isMember ? "My Projects" : "Total Projects"} value={memberProjects.length} icon={FolderKanban} color="orange" />
        <StatsCard title={isMember ? "My Tasks" : "Pending Tasks"} value={pendingTasks} icon={CheckCircle2} color="red" />
        {!isMember && <StatsCard title="Team Members" value={team.length} icon={Users} color="blue" />}
        <StatsCard 
          title="Efficiency" 
          value={`${memberTasks.length > 0 ? Math.round((memberTasks.filter(t => t.status === 'Done' || t.status === 'Completed').length / memberTasks.length) * 100) : 0}%`} 
          icon={BarChart} 
          color="green" 
        />
      </div>

      {/* Pending Approval Widget - Admin Only */}
      {!isMember && (
        <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Pending Employee Approvals</h3>
            {unverifiedMembers.length > 0 && (
              <span className="text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full">
                {unverifiedMembers.length} Pending
              </span>
            )}
          </div>
          {unverifiedMembers.length > 0 ? (
            <div className="space-y-3">
              {unverifiedMembers.slice(0, 3).map(member => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-sm">
                      {member.avatar}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{member.name || member.fullName}</h4>
                      <p className="text-xs text-slate-500">{member.email}</p>
                      <p className="text-xs font-medium text-orange-600 dark:text-orange-400">
                        ID: {member.employeeId || 'Not Generated'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      member.status === 'Pending' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {member.status}
                    </span>
                    {!member.employeeId && (
                      <Button 
                        size="sm" 
                        onClick={() => handleCreateEmployeeId(member.id)}
                        className="bg-blue-500 hover:bg-blue-600 text-xs"
                      >
                        Create ID
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      onClick={() => handleApproveMember(member.id)}
                      className="bg-green-500 hover:bg-green-600 text-xs"
                      disabled={!member.employeeId}
                    >
                      Approve
                    </Button>
                    {isAdminAuthenticated && (
                      <Button 
                        size="sm" 
                        variant="danger"
                        onClick={() => handleRejectMember(member.id)}
                        className="text-xs"
                      >
                        Reject
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              {unverifiedMembers.length > 3 && (
                <div className="text-center pt-2">
                  <button 
                    onClick={() => {
                      // Navigate to admin panel - you might need to adjust this based on your routing
                      alert('Navigate to Admin Panel > Member Verification for full list');
                    }}
                    className="text-orange-600 hover:text-orange-700 text-sm font-medium"
                  >
                    View All {unverifiedMembers.length} Pending Members →
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              <Users size={48} className="mx-auto mb-4 text-slate-300" />
              <p className="text-sm">No pending employee approvals</p>
              <p className="text-xs mt-2">New member registrations will appear here for approval</p>
            </div>
          )}
        </Card>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 min-h-[400px]">
        <Card className="xl:col-span-2 p-6 flex flex-col border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Project Analytics</h3>
            <div className="text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full">Top 5 Projects</div>
          </div>
          <div className="flex-1 w-full min-h-0">
             <ResponsiveContainer width="100%" height="100%">
               <RechartsBarChart data={memberProjects.slice(0, 5)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                 <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#F97316" />
                 <XAxis dataKey="title" stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                 <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} cursor={{fill: 'transparent'}}/>
                 <Bar dataKey="progress" fill="url(#orangeGradient)" radius={[4, 4, 0, 0]} barSize={40} />
                 <defs>
                   <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stopColor="#F97316" stopOpacity={1}/>
                     <stop offset="100%" stopColor="#EA580C" stopOpacity={0.8}/>
                   </linearGradient>
                 </defs>
               </RechartsBarChart>
             </ResponsiveContainer>
          </div>
        </Card>
        
        <Card className="p-6 flex flex-col border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Status Distribution</h3>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie data={projectStatusData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" cx="50%" cy="50%">
                   {projectStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                 </Pie>
                 <RechartsTooltip />
                 <Legend verticalAlign="bottom" height={36}/>
               </PieChart>
             </ResponsiveContainer>
          </div>
          <div className="text-center mt-4 text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-4 py-2 rounded-full">
            {activeProjects} Active / {projects.length} Total
          </div>
        </Card>
      </div>
      
      {/* Level Selection Modal for Employee Approval */}
      {levelApprovalModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
          <Card className="w-full max-w-md mx-4 sm:mx-auto p-4 sm:p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg sm:text-xl font-bold">Assign Employee Level</h3>
              <button 
                onClick={() => setLevelApprovalModal({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' })} 
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20}/>
              </button>
            </div>
            
            <div className="mb-4">
              <p className="text-sm text-slate-600 mb-2">
                Approving: <span className="font-semibold text-slate-800">{levelApprovalModal.memberName}</span>
              </p>
              <p className="text-xs text-slate-500">
                Select the appropriate level for this employee (L1 = Entry Level, L10 = Senior Executive)
              </p>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Employee Level
              </label>
              <select 
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-orange-500"
                value={levelApprovalModal.selectedLevel}
                onChange={(e) => setLevelApprovalModal(prev => ({ ...prev, selectedLevel: e.target.value }))}
              >
                {[...Array(10)].map((_, i) => {
                  const level = `L${i + 1}`;
                  const descriptions = {
                    'L1': 'Level 1',
                    'L2': 'Level 2',
                    'L3': 'Level 3',
                    'L4': 'Level 4',
                    'L5': 'Level 5',
                    'L6': 'Level 6',
                    'L7': 'Level 7',
                    'L8': 'Level 8',
                    'L9': 'Level 9',
                    'L10': 'Level 10'
                  };
                  return (
                    <option key={level} value={level}>
                      {level} - {descriptions[level]}
                    </option>
                  );
                })}
              </select>
            </div>
            
            <div className="flex gap-3">
              <Button 
                variant="secondary" 
                onClick={() => setLevelApprovalModal({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' })}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleConfirmApproval}
                className="flex-1 bg-green-500 hover:bg-green-600"
              >
                Approve with {levelApprovalModal.selectedLevel}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

const StatsCard = ({ title, value, color, icon: Icon }) => {
  const colorMap = {
    orange: "bg-gradient-to-r from-orange-100 to-orange-200 text-orange-700 dark:from-orange-900/40 dark:to-orange-800/40 dark:text-orange-300 shadow-lg shadow-orange-500/20",
    red: "bg-gradient-to-r from-red-100 to-red-200 text-red-700 dark:from-red-900/40 dark:to-red-800/40 dark:text-red-300 shadow-lg shadow-red-500/20",
    blue: "bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700 dark:from-blue-900/40 dark:to-blue-800/40 dark:text-blue-300 shadow-lg shadow-blue-500/20",
    green: "bg-gradient-to-r from-green-100 to-green-200 text-green-700 dark:from-green-900/40 dark:to-green-800/40 dark:text-green-300 shadow-lg shadow-green-500/20",
  };
  return (
    <Card className="p-4 sm:p-6 flex flex-col justify-between hover:-translate-y-2 transition-transform cursor-pointer group border-2 border-transparent hover:border-orange-200 dark:hover:border-orange-800">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex-1">
          <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white group-hover:text-orange-500 transition-colors mb-2 sm:mb-3">{title}</h3>
          <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white group-hover:text-orange-500 transition-colors">{value}</h3>
        </div>
        <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center ${colorMap[color]} group-hover:scale-110 transition-transform shadow-xl`}>
          {Icon ? (
            <div className="text-white flex items-center justify-center">
              <Icon size={24} strokeWidth={2} />
            </div>
          ) : (
            <div className="text-white font-bold text-lg">📊</div>
          )}
        </div>
      </div>
    </Card>
  );
};

const ProjectsView = ({ projects, tasks, team, user, isAdminAuthenticated, onUpdateProgress }) => {
  // All React hooks must be called before any early returns
  const [viewMode, setViewMode] = useState('grid');
  const [selectedProject, setSelectedProject] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [showStartProjectPopup, setShowStartProjectPopup] = useState(false);
  const [showCompletedProjectPopup, setShowCompletedProjectPopup] = useState(false);
  const [newProject, setNewProject] = useState({ title: '', desc: '', priority: 'Medium', deadline: '', projectHead: '' });
  const [isEditMode, setIsEditMode] = useState(false);
  const [editProject, setEditProject] = useState({ title: '', desc: '', priority: 'Medium', deadline: '', projectHead: '' });
  const [newTask, setNewTask] = useState({ title: '', assignedTo: '', priority: 'Medium' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');

  // Calculate task distribution statistics for each project
  const calculateProjectTaskStats = (projectTasks) => {
    let totalMainTasks = projectTasks.length;
    let totalSubtasks = 0;
    let pendingMainTasks = 0;
    let pendingSubtasks = 0;
    let completedTasks = 0;
    
    projectTasks.forEach(task => {
      // Count completed main tasks
      if (task.status === 'Completed' || task.status === 'Done') {
        completedTasks++;
      }
      
      // Count main tasks (excluding completed ones)
      if (task.status !== 'Completed') {
        pendingMainTasks++;
      }
      
      // Count subtasks
      if (task.subtasks && task.subtasks.length > 0) {
        totalSubtasks += task.subtasks.length;
        // Count pending subtasks (excluding completed ones)
        task.subtasks.forEach(subtask => {
          if (!subtask.done) {
            pendingSubtasks++;
          }
        });
      }
    });
    
    return {
      totalMainTasks,
      totalSubtasks,
      pendingMainTasks,
      pendingSubtasks,
      completedTasks,
      totalTasks: totalMainTasks + totalSubtasks,
      totalPending: pendingMainTasks + pendingSubtasks
    };
  };

  // Handle project completion/rejection/hold
  const handleProjectCompletion = async (projectId, action) => {
    console.log('🎯 handleProjectCompletion called:', { projectId, action, user: user?.displayName });
    
    try {
      let status, completedAt;
      
      // Check if action is 'approve' (complete) - verify all tasks are completed
      if (action === 'approve') {
        const projectTasks = tasks.filter(task => task.projectId === projectId);
        const incompleteTasks = projectTasks.filter(task => {
          // Check if main task is not completed
          if (task.status !== 'Completed' && task.status !== 'Done') {
            return true;
          }
          // Check if any subtasks are not completed
          if (task.subtasks && task.subtasks.length > 0) {
            const incompleteSubtasks = task.subtasks.filter(subtask => !subtask.done);
            return incompleteSubtasks.length > 0;
          }
          return false;
        });
        
        if (incompleteTasks.length > 0) {
          alert(`Cannot complete project! ${incompleteTasks.length} task(s) still incomplete. Please complete all tasks and subtasks first.`);
          return;
        }
      }
      
      switch(action) {
        case 'approve':
          status = 'Completed';
          completedAt = serverTimestamp();
          break;
        case 'reject':
          status = 'In Progress';
          completedAt = null;
          break;
        case 'hold':
          status = 'On Hold';
          completedAt = null;
          break;
        case 'resume':
          status = 'Active';
          completedAt = null;
          break;
        default:
          status = 'Active';
          completedAt = null;
      }
      
      console.log('📝 Updating project to:', { status, completedAt });
      
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), {
        status: status,
        completedAt: completedAt,
        completedBy: action === 'approve' ? (user?.displayName || user?.email || 'Admin') : null,
        updatedAt: serverTimestamp()
      });
      
      console.log('✅ Project updated successfully!');
      
      // Navigate back to projects grid after completion or rejection
      if (action === 'approve' || action === 'reject') {
        setViewMode('grid');
        setSelectedProject(null);
        alert(`Project ${status === 'Completed' ? 'completed successfully!' : 'rejected!'}`);
      } else {
        // Update the selectedProject state to reflect the change immediately for hold/resume
        if (selectedProject && selectedProject.id === projectId) {
          setSelectedProject({
            ...selectedProject,
            status: status,
            completedAt: completedAt,
            completedBy: action === 'approve' ? (user?.displayName || user?.email || 'Admin') : null
          });
        }
      }
      
    } catch (error) {
      console.error('❌ Error updating project:', error);
      alert('Error updating project: ' + error.message);
    }
  };

  // Handle project deletion
  const handleProjectDelete = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone and will also delete all associated tasks.')) {
      return;
    }
    
    try {
      console.log('🗑️ Deleting project:', projectId);
      
      // Delete all tasks associated with this project
      const projectTasks = tasks.filter(task => task.projectId === projectId);
      for (const task of projectTasks) {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id));
      }
      
      // Delete the project
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId));
      
      // Close detail view and refresh
      setSelectedProject(null);
      setViewMode('grid');
      setTimeout(() => onUpdateProgress(), 500);
      
      alert('Project deleted successfully!');
      
    } catch (error) {
      console.error('❌ Error deleting project:', error);
      alert('Error deleting project: ' + error.message);
    }
  };

  // Check if user can approve/reject project (admin or project head)
  const canManageProject = (project) => {
    if (isAdminAuthenticated) return true;
    return project.projectHead === user?.displayName || project.projectHead === user?.email;
  };

  // Handle project editing
  const handleEditProject = () => {
    console.log('Edit Project clicked');
    console.log('Selected Project:', selectedProject);
    console.log('Is Admin:', isAdminAuthenticated);
    console.log('User:', user?.displayName);
    
    // Check if user is admin
    if (!isAdminAuthenticated) {
      alert('Only administrators can edit projects.');
      return;
    }
    
    if (selectedProject) {
      // Check if project can be edited (not completed, rejected, or on hold)
      if (selectedProject.status === 'Completed' || selectedProject.status === 'Rejected' || selectedProject.status === 'On Hold') {
        alert(`Project cannot be edited because it is ${selectedProject.status}.`);
        return;
      }
      
      console.log('Setting edit project data...');
      setEditProject({
        title: selectedProject.title || '',
        desc: selectedProject.description || '',
        priority: selectedProject.priority || 'Medium',
        deadline: selectedProject.deadline || '',
        projectHead: selectedProject.projectHead || ''
      });
      console.log('Setting edit mode to true...');
      setIsEditMode(true);
    } else {
      console.log('No selected project found');
    }
  };

  // Handle project update
  const handleUpdateProject = async () => {
    if (!selectedProject || !editProject.title) return;
    
    try {
      const oldProjectHead = selectedProject.projectHead;
      const newProjectHead = editProject.projectHead;
      
      // Update project details
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', selectedProject.id), {
        title: editProject.title,
        description: editProject.desc,
        priority: editProject.priority,
        deadline: editProject.deadline,
        projectHead: newProjectHead,
        updatedAt: serverTimestamp()
      });
      
      // If project head changed, reassign all tasks to the new project head
      if (oldProjectHead !== newProjectHead && newProjectHead) {
        console.log('🔄 Project head changed, reassigning tasks from', oldProjectHead, 'to', newProjectHead);
        
        // Get all tasks for this project
        const projectTasks = tasks.filter(task => task.projectId === selectedProject.id);
        
        // Reassign each task to the new project head
        const reassignPromises = projectTasks.map(task => 
          updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id), {
            assignedTo: newProjectHead,
            updatedAt: serverTimestamp()
          })
        );
        
        // Also reassign all subtasks within each task
        const reassignSubtaskPromises = projectTasks.map(task => {
          if (task.subtasks && task.subtasks.length > 0) {
            const updatedSubtasks = task.subtasks.map(subtask => ({
              ...subtask,
              assignedTo: newProjectHead
            }));
            
            return updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id), {
              subtasks: updatedSubtasks,
              updatedAt: serverTimestamp()
            });
          }
          return Promise.resolve();
        });
        
        // Execute all reassignments
        await Promise.all([...reassignPromises, ...reassignSubtaskPromises]);
        
        console.log(`✅ Reassigned ${projectTasks.length} tasks and their subtasks to ${newProjectHead}`);
      }
      
      setIsEditMode(false);
      console.log('Project updated successfully');
      
      // Update the selectedProject state to reflect the changes
      setSelectedProject({
        ...selectedProject,
        title: editProject.title,
        description: editProject.desc,
        priority: editProject.priority,
        deadline: editProject.deadline,
        projectHead: newProjectHead
      });
      
    } catch (error) {
      console.error('Error updating project:', error);
      alert('Error updating project: ' + error.message);
    }
  };

  // Handle project export to Excel/CSV
  const handleExportProject = () => {
    if (!selectedProject) return;
    
    const projectTasks = tasks.filter(task => task.projectId === selectedProject.id);
    const completedTasks = projectTasks.filter(task => task.status === 'Done' || task.status === 'Completed').length;
    
    // Create CSV content
    let csvContent = '\ufeff'; // UTF-8 BOM for Excel
    
    // Project Information Section
    csvContent += 'PROJECT REPORT\n';
    csvContent += `Project Name,${selectedProject.title || 'N/A'}\n`;
    csvContent += `Description,"${(selectedProject.description || 'N/A').replace(/"/g, '""')}"\n`;
    csvContent += `Status,${selectedProject.status || 'N/A'}\n`;
    csvContent += `Priority,${selectedProject.priority || 'N/A'}\n`;
    csvContent += `Deadline,${selectedProject.deadline || 'N/A'}\n`;
    csvContent += `Project Head,${selectedProject.projectHead || 'N/A'}\n`;
    csvContent += `Progress,${selectedProject.progress || 0}%\n`;
    csvContent += `Created Date,${selectedProject.createdAt?.toDate?.().toLocaleDateString() || 'N/A'}\n`;
    csvContent += `Completed Date,${selectedProject.completedAt?.toDate?.().toLocaleDateString() || 'N/A'}\n\n`;
    
    // Task Statistics Section
    csvContent += 'TASK STATISTICS\n';
    csvContent += `Total Tasks,${projectTasks.length}\n`;
    csvContent += `Completed Tasks,${completedTasks}\n`;
    csvContent += `In Progress Tasks,${projectTasks.filter(task => task.status === 'In Progress').length}\n`;
    csvContent += `To Do Tasks,${projectTasks.filter(task => task.status === 'To Do').length}\n`;
    csvContent += `Completion Rate,${projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0}%\n\n`;
    
    // Task List Section
    csvContent += 'TASK LIST\n';
    csvContent += 'Task Title,Status,Priority,Assigned To,Created Date,Completed Date\n';
    
    projectTasks.forEach(task => {
      const taskTitle = (task.title || '').replace(/"/g, '""');
      const assignedTo = (task.assignedTo || '').replace(/"/g, '""');
      csvContent += `"${taskTitle}",${task.status || 'N/A'},${task.priority || 'N/A'},"${assignedTo}",${task.createdAt?.toDate?.().toLocaleDateString() || 'N/A'},${task.completedAt?.toDate?.().toLocaleDateString() || 'N/A'}\n`;
    });
    
    // Create and download CSV file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `project-report-${selectedProject.title.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    console.log('Project exported to Excel successfully');
  };

  // Filter data based on user role
  const isMember = !isAdminAuthenticated;
  const userName = user?.displayName || '';

  // For members, filter projects where they are assigned via tasks or subtasks
  const memberProjects = useMemo(() => isMember ? 
    projects.filter(project => {
      // Check if user is the project head
      // Match by email, name, or displayName since projectHead could be any of these
      const userDisplayName = user?.displayName?.toString().trim().toLowerCase() || '';
      const userEmail = user?.email?.toString().trim().toLowerCase() || '';
      const projectHead = project.projectHead?.toString().trim().toLowerCase() || '';
      
      const isProjectHead = projectHead === userDisplayName || 
                           projectHead === userEmail ||
                           projectHead === userName?.toString().trim().toLowerCase();
      
      // If user is project head, show the project even without tasks
      if (isProjectHead) {
        console.log('✅ User is project head:', {
          projectHead: project.projectHead,
          userDisplayName: user?.displayName,
          userEmail: user?.email,
          userName: userName,
          projectTitle: project.title
        });
        return true;
      }
      
      // Check if user has tasks assigned in this project OR created tasks in this project
      return tasks.some(task => {
        // Check main task assignment
        const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
        const taskCreatedBy = task.createdBy?.toString().trim().toLowerCase();
        const memberName = userName?.toString().trim().toLowerCase();
        const mainTaskMatches = taskAssigned === memberName;
        const createdTaskMatches = taskCreatedBy === memberName;
        
        // Check subtask assignments
        const hasSubtaskAssignment = task.subtasks?.some(subtask => {
          const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
          return subtaskAssigned === memberName;
        });
        
        return (mainTaskMatches || createdTaskMatches || hasSubtaskAssignment) && task.projectId === project.id;
      });
    }) : projects, [projects, tasks, isMember, userName]);

  const filteredProjects = useMemo(() => {
    let filtered = memberProjects;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'All') {
      filtered = filtered.filter(p => p.status === filterStatus);
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      switch(sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'progress':
          return b.progress - a.progress;
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return new Date(b.createdAt?.toDate?.() || b.createdAt) - new Date(a.createdAt?.toDate?.() || a.createdAt);
      }
    });
    
    return filtered;
  }, [memberProjects, searchTerm, filterStatus, sortBy]);

    // Error boundary - if data is not loaded yet
    if (!projects || !tasks || !team) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <FolderKanban className="text-orange-500" size={24} />
            </div>
            <p className="text-slate-600">Loading projects data...</p>
          </div>
        </div>
      );
    }

  const handleCreateProject = async () => {
    if (!newProject.title) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'projects'), {
      title: newProject.title, 
      description: newProject.desc, 
      status: 'Active', 
      progress: 0, 
      priority: newProject.priority,
      deadline: newProject.deadline,
      projectHead: newProject.projectHead,
      createdAt: serverTimestamp(), 
      createdBy: user.uid,
      teamMembers: [],
      started: false
    });
    setNewProject({ title: '', desc: '', priority: 'Medium', deadline: '', projectHead: '' });
    setViewMode('grid');
  };

  // Handle task creation with project start and completed validation
  const handleTaskButtonClick = () => {
    // Check if project is completed
    if (selectedProject.status === 'Completed') {
      setShowCompletedProjectPopup(true);
      return;
    }
    
    // Check if project is started
    if (!selectedProject.started || selectedProject.started === false) {
      setShowStartProjectPopup(true);
    } else {
      setIsTaskModalOpen(true);
    }
  };

  // Handle starting project from popup
  const handleStartProjectFromPopup = async () => {
    await handleProjectStatusChange(selectedProject.id, 'In Progress', true);
    setShowStartProjectPopup(false);
    setIsTaskModalOpen(true);
  };

  const handleCreateTask = async () => {
    if (!newTask.title || !selectedProject) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'), {
      projectId: selectedProject.id, 
      title: newTask.title, 
      assignedTo: newTask.assignedTo, 
      priority: newTask.priority,
      status: 'To Do',
      subtasks: [],
      createdBy: user?.displayName || user?.email || 'Unknown', // Track who created the task
      createdAt: serverTimestamp()
    });
    setNewTask({ title: '', assignedTo: '', priority: 'Medium' });
    setIsTaskModalOpen(false);
    setTimeout(() => onUpdateProgress(), 500);
  };

  // Level-based permission functions
  const getCurrentUserLevel = () => {
    const currentUser = team.find(member => 
      member.uid === user?.uid || 
      member.email === user?.email || 
      member.name === user?.displayName
    );
    return currentUser?.level || null;
  };

  const getLevelNumber = (levelString) => {
    if (!levelString) return 0;
    const match = levelString.match(/L(\d+)/);
    return match ? parseInt(match[1]) : 0;
  };

  const getFilteredTeamMembers = () => {
    const currentUserLevel = getCurrentUserLevel();
    const currentUserLevelNum = getLevelNumber(currentUserLevel);
    
    // Admin can assign to everyone
    if (isAdminAuthenticated) {
      return team.sort((a, b) => {
        const levelA = getLevelNumber(a.level);
        const levelB = getLevelNumber(b.level);
        return levelA - levelB; // Sort by level ascending (L1, L2, L3...)
      });
    }
    
    // If user has no level, they can't assign tasks
    if (!currentUserLevel) {
      return [];
    }
    
    // Filter team members to only show those at same level or higher (L1 can assign to L1, L2, L3, etc.)
    // Then sort by level ascending
    return team
      .filter(member => {
        const memberLevelNum = getLevelNumber(member.level);
        return memberLevelNum >= currentUserLevelNum;
      })
      .sort((a, b) => {
        const levelA = getLevelNumber(a.level);
        const levelB = getLevelNumber(b.level);
        return levelA - levelB; // Sort by level ascending (L1, L2, L3...)
      });
  };

  // Handle subtask updates
  
  const addSubtask = async (task, subtaskTitle, assignee) => {
      console.log('➕ Adding subtask:', { taskId: task.id, subtaskTitle, assignee });
      
      const _assignee = assignee || null;
      const newSub = { 
        id: crypto.randomUUID(), 
        title: subtaskTitle, 
        done: false, 
        assignedTo: _assignee,
        status: 'To Do',
        createdBy: user?.displayName || user?.email || 'Unknown',
        createdAt: new Date().toISOString()
      };
      const updatedSubtasks = [...(task.subtasks || []), newSub];
      
      console.log('💾 Adding subtask to task:', { taskId: task.id, newSub, updatedSubtasks });
      
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id), { subtasks: updatedSubtasks });
      
      // Update project progress after adding subtask
      setTimeout(() => onUpdateProgress(), 500);
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    // Get the current task to check subtasks
    const taskRef = doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId);
    const taskSnap = await getDoc(taskRef);
    
    if (taskSnap.exists()) {
      const taskData = taskSnap.data();
      
      // Check if trying to complete a task that has incomplete subtasks
      if (newStatus === 'Completed' && taskData.subtasks && taskData.subtasks.length > 0) {
        const incompleteSubtasks = taskData.subtasks.filter(subtask => 
          subtask.status !== 'Completed' && !subtask.done
        );
        
        if (incompleteSubtasks.length > 0) {
          alert(`Cannot complete task: ${incompleteSubtasks.length} subtask(s) still pending:\n${incompleteSubtasks.map(st => `- ${st.title}`).join('\n')}`);
          return;
        }
      }
    }
    
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId), { 
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    
    // Update project progress after task status change
    setTimeout(() => onUpdateProgress(), 500);
  };

  const updateSubtaskStatus = async (taskId, subtaskId, newStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const updatedSubtasks = task.subtasks.map(subtask => 
      subtask.id === subtaskId 
        ? { ...subtask, status: newStatus, updatedAt: new Date().toISOString() }
        : subtask
    );
    
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId), { 
      subtasks: updatedSubtasks,
      updatedAt: serverTimestamp()
    });
    
    // Update project progress after subtask status change
    setTimeout(() => onUpdateProgress(), 500);
  };

  // Calculate project progress dynamically including subtasks
  const calculateProjectProgress = (projectId) => {
    const projectTasks = tasks.filter(task => task.projectId === projectId);
    
    if (projectTasks.length === 0) {
      return 0;
    }

    let totalItems = 0;
    let completedItems = 0;

    projectTasks.forEach(task => {
      // Count main task
      totalItems++;
      if (task.status === 'Done' || task.status === 'Completed') {
        completedItems++;
      }

      // Count subtasks
      if (task.subtasks && task.subtasks.length > 0) {
        task.subtasks.forEach(subtask => {
          totalItems++;
          if (subtask.done) {
            completedItems++;
          }
        });
      }
    });

    const progress = Math.round((completedItems / totalItems) * 100);
    return progress;
  };

  // Check if all tasks and subtasks are completed for a project
  const areAllTasksCompleted = (projectId) => {
    const projectTasks = tasks.filter(task => task.projectId === projectId);
    const incompleteTasks = projectTasks.filter(task => {
      if (task.status !== 'Completed' && task.status !== 'Done') {
        return true;
      }
      if (task.subtasks && task.subtasks.length > 0) {
        const incompleteSubtasks = task.subtasks.filter(subtask => !subtask.done);
        return incompleteSubtasks.length > 0;
      }
      return false;
    });
    
    return incompleteTasks.length === 0;
  };

  // Handle new project workflow status changes
  const handleProjectStatusChange = async (projectId, newStatus, markStarted = false) => {
    console.log('🎯 handleProjectStatusChange called:', { projectId, newStatus, markStarted, user: user?.displayName });
    
    try {
      const updateData = {
        status: newStatus,
        updatedAt: serverTimestamp()
      };

      // Add started flag when project is started
      if (markStarted) {
        updateData.started = true;
        updateData.startedAt = serverTimestamp();
        updateData.startedBy = user?.displayName || user?.email || 'Unknown';
      }

      // Add submission details when project is submitted
      if (newStatus === 'Submitted') {
        updateData.submittedAt = serverTimestamp();
        updateData.submittedBy = user?.displayName || user?.email || 'Unknown';
      }

      // Add completion details when project is completed
      if (newStatus === 'Completed') {
        // Verify all tasks are completed before allowing completion
        const projectTasks = tasks.filter(task => task.projectId === projectId);
        const incompleteTasks = projectTasks.filter(task => {
          if (task.status !== 'Completed' && task.status !== 'Done') {
            return true;
          }
          if (task.subtasks && task.subtasks.length > 0) {
            const incompleteSubtasks = task.subtasks.filter(subtask => !subtask.done);
            return incompleteSubtasks.length > 0;
          }
          return false;
        });
        
        if (incompleteTasks.length > 0) {
          alert(`Cannot complete project! ${incompleteTasks.length} task(s) still incomplete. Please complete all tasks and subtasks first.`);
          return;
        }
        
        updateData.completedAt = serverTimestamp();
        updateData.completedBy = user?.displayName || user?.email || 'Admin';
      }

      console.log('📝 Updating project to:', updateData);
      
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), updateData);
      
      console.log('✅ Project updated successfully');
      setTimeout(() => onUpdateProgress(), 500);
      
      // Update local state for immediate UI feedback
      if (selectedProject && selectedProject.id === projectId) {
        setSelectedProject({
          ...selectedProject,
          ...updateData
        });
      }
      
    } catch (error) {
      console.error('❌ Error updating project:', error);
      alert('Error updating project status. Please try again.');
    }
  };

  // Handle subtask checkbox toggles (for ProjectsView)
  const updateSubtask = async (task, subtaskIndex, newStatus) => {
    const updatedSubtasks = [...(task.subtasks || [])];
    updatedSubtasks[subtaskIndex].done = newStatus;
    
    // Only update subtasks, don't change main task status
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id), { 
      subtasks: updatedSubtasks
    });
    
    // Update project progress after subtask toggle
    setTimeout(() => onUpdateProgress(), 500);
  };

  // Make updateSubtaskStatus globally available for TaskItem component
  window.updateSubtaskStatus = updateSubtaskStatus;

  const projectTasks = selectedProject ? tasks.filter(t => t.projectId === selectedProject.id) : [];
  const memberProjectTasks = isMember ? 
    projectTasks.filter(task => {
      const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
      const taskCreatedBy = task.createdBy?.toString().trim().toLowerCase();
      const memberName = userName?.toString().trim().toLowerCase();
      const mainTaskMatches = taskAssigned === memberName;
      const createdTaskMatches = taskCreatedBy === memberName;
      
      // Also include tasks where member has assigned subtasks
      const hasSubtaskAssignment = task.subtasks?.some(subtask => {
        const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
        return subtaskAssigned === memberName;
      });
      
      const shouldShow = mainTaskMatches || createdTaskMatches || hasSubtaskAssignment;
      
      // Debug logging for each task
      console.log('🔍 Task Filtering Check:', {
        taskTitle: task.title,
        taskAssigned: taskAssigned,
        taskCreatedBy: taskCreatedBy,
        memberName: memberName,
        mainTaskMatches: mainTaskMatches,
        createdTaskMatches: createdTaskMatches,
        hasSubtaskAssignment: hasSubtaskAssignment,
        shouldShow: shouldShow,
        projectId: task.projectId
      });
      
      return shouldShow;
    }).flatMap(task => {
      const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
      const taskCreatedBy = task.createdBy?.toString().trim().toLowerCase();
      const memberName = userName?.toString().trim().toLowerCase();
      const mainTaskMatches = taskAssigned === memberName;
      const createdTaskMatches = taskCreatedBy === memberName;
      
      // Check if user has assigned subtasks
      const hasSubtaskAssignment = task.subtasks?.some(subtask => {
        const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
        return subtaskAssigned === memberName;
      });
      
      const result = [];
      
      // If user is the main task assignee or creator, show the main task
      if (mainTaskMatches || createdTaskMatches) {
        result.push(task);
      }
      
      // If user has subtask assignments, convert each subtask into a main task
      if (hasSubtaskAssignment && !mainTaskMatches && !createdTaskMatches) {
        const userSubtasks = task.subtasks.filter(subtask => {
          const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
          return subtaskAssigned === memberName;
        });
        
        userSubtasks.forEach(subtask => {
          result.push({
            id: `${task.id}_${subtask.id}`, // Unique ID for the subtask-as-main-task
            title: subtask.title,
            description: `Subtask from: ${task.title}`,
            assignedTo: subtask.assignedTo,
            status: subtask.status || 'To Do',
            priority: task.priority,
            projectId: task.projectId,
            projectTitle: selectedProject?.title || 'Unknown Project',
            createdBy: subtask.createdBy || task.createdBy,
            createdAt: subtask.createdAt || task.createdAt,
            isSubtaskAsMainTask: true,
            originalTaskId: task.id,
            originalSubtaskId: subtask.id,
            parentTaskTitle: task.title,
            subtasks: [], // No subtasks for the converted task
            done: subtask.done || false
          });
        });
      }
      
      return result;
    }) : projectTasks;
  
  const projectStats = {
    total: memberProjects.length,
    active: memberProjects.filter(p => p.status === 'Active').length,
    completed: memberProjects.filter(p => p.status === 'Completed').length,
    onHold: memberProjects.filter(p => p.status === 'On Hold').length
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header with Stats */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {viewMode === 'detail' ? (
              <span className="flex items-center gap-2 cursor-pointer" onClick={() => setViewMode('grid')}>
                <span className="text-slate-400 hover:text-orange-500">Projects</span> <ChevronRight size={16} className="text-slate-400"/> {selectedProject.title}
              </span>
            ) : "Projects"}
          </h2>
          {viewMode === 'grid' && isAdminAuthenticated && <Button onClick={() => setViewMode('create')} icon={Plus}>New Project</Button>}
        </div>
      </div>

      {viewMode === 'create' && (
        <Card className="max-w-2xl mx-auto p-8 w-full">
            <h3 className="text-xl font-bold mb-6">Create New Project</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Project Title" value={newProject.title} onChange={e => setNewProject({...newProject, title: e.target.value})} placeholder="e.g. Website Redesign" />
              <div className="mb-3">
                <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Priority</label>
                <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500" value={newProject.priority} onChange={e => setNewProject({...newProject, priority: e.target.value})}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
            <TextArea 
              label="Project Description" 
              value={newProject.desc} 
              onChange={e => setNewProject({...newProject, desc: e.target.value})} 
              placeholder="Provide a detailed description of the project, goals, scope, and requirements..." 
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="mb-3">
                <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Project Head</label>
                <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500" value={newProject.projectHead} onChange={e => setNewProject({...newProject, projectHead: e.target.value})}>
                  <option value="">Select Project Head (Optional)</option>
                  {team
                    .filter(m => m.status === 'Active')
                    .sort((a, b) => {
                      const levelOrder = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'];
                      const aLevelIndex = levelOrder.indexOf(a.level) !== -1 ? levelOrder.indexOf(a.level) : 1000;
                      const bLevelIndex = levelOrder.indexOf(b.level) !== -1 ? levelOrder.indexOf(b.level) : 1000;
                      return aLevelIndex - bLevelIndex;
                    })
                    .map(member => (
                      <option key={member.id} value={member.fullName || member.name || member.firstName || member.email || `User-${member.id?.slice(-4)}`}>
                        {member.email || 'N/A'} ({member.employeeId || 'N/A'} - {member.fullName || member.name || member.firstName} - {member.level || 'No Level'})
                      </option>
                    ))}
                </select>
              </div>
              <Input label="Deadline" type="date" value={newProject.deadline} onChange={e => setNewProject({...newProject, deadline: e.target.value})} />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleCreateProject}>Create Project</Button>
              <Button variant="ghost" onClick={() => setViewMode('grid')}>Cancel</Button>
            </div>
        </Card>
      )}

      {viewMode === 'grid' && (
        <div className="space-y-6">
          {/* Stats Cards - Dashboard Style */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <StatsCard title={isMember ? "My Projects" : "Total Projects"} value={projectStats.total} icon={FolderKanban} color="blue" />
            <StatsCard title="Active" value={projectStats.active} icon={CheckCircle2} color="green" />
            <StatsCard title="Completed" value={projectStats.completed} icon={CheckCircle2} color="orange" />
            <StatsCard title="On Hold" value={projectStats.onHold} icon={Clock} color="red" />
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search projects..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <select 
              className="px-4 py-2 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="On Hold">On Hold</option>
            </select>
            <select 
              className="px-4 py-2 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
            >
              <option value="createdAt">Created Date</option>
              <option value="title">Title</option>
              <option value="progress">Progress</option>
              <option value="status">Status</option>
            </select>
            <div className="flex gap-2">
              <Button 
                variant={viewMode === 'grid' ? 'primary' : 'ghost'} 
                onClick={() => setViewMode('grid')}
                className="px-3"
              >
                Grid
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'primary' : 'ghost'} 
                onClick={() => setViewMode('list')}
                className="px-3"
              >
                List
              </Button>
            </div>
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProjects.length > 0 ? (
              filteredProjects.map(project => (
                <Card key={project.id} className={`group relative overflow-hidden hover:shadow-[0_0_20px_rgba(249,115,22,0.15)] transition-all ${
                  project.status === 'Completed' || project.status === 'Rejected' 
                    ? 'cursor-not-allowed opacity-75' 
                    : 'cursor-pointer'
                }`}>
                  <div onClick={() => {
                    // Prevent opening completed or rejected projects
                    if (project.status === 'Completed' || project.status === 'Rejected') {
                      alert(`This project is ${project.status.toLowerCase()} and cannot be opened.`);
                      return;
                    }
                    setSelectedProject(project); 
                    setViewMode('detail'); 
                  }} className="p-6">
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <div className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                            project.status === 'Active' ? 'bg-green-100 text-green-600' :
                            project.status === 'Completed' ? 'bg-blue-100 text-blue-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {project.status}
                          </div>
                          {project.priority && (
                            <div className={`px-2 py-1 rounded text-xs font-medium ${
                              project.priority === 'High' ? 'bg-red-100 text-red-600' :
                              project.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-green-100 text-green-600'
                            }`}>
                              {project.priority}
                            </div>
                          )}
                        </div>
                        <MoreVertical size={16} className="text-slate-400" />
                     </div>
                     <h3 className="text-xl font-bold mb-2 group-hover:text-orange-500 transition-colors">{project.title}</h3>
                     <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">{project.description || "No description provided."}</p>
                     
                     {project.projectHead && (
                       <div className="flex items-center gap-2 mb-3">
                         <div className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                           <User size={12} className="text-orange-600 dark:text-orange-400" />
                         </div>
                         <div className="flex items-center gap-1">
                           <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Project Head:</span>
                           <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">{project.projectHead}</span>
                         </div>
                       </div>
                     )}
                     
                     <div className="space-y-3">
                        <div className="flex justify-between text-xs text-slate-500 font-medium">
                          <span>Progress</span>
                          <span>{calculateProjectProgress(project.id)}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full transition-all duration-500" style={{width: `${calculateProjectProgress(project.id)}%`}}></div>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>Tasks: {tasks.filter(t => t.projectId === project.id).length}</span>
                          {project.deadline && <span>Due: {new Date(project.deadline).toLocaleDateString()}</span>}
                        </div>
                        
                        {/* Project Status Badge */}
                        {project.status !== 'Active' && (
                          <div className="mt-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              project.status === 'Completed' 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : project.status === 'Rejected'
                                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                : project.status === 'On Hold'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400'
                            }`}>
                              {project.status === 'Completed' && '✅ Completed'}
                              {project.status === 'Rejected' && '❌ Rejected'}
                              {project.status === 'On Hold' && '⏸️ On Hold'}
                              {project.status !== 'Completed' && project.status !== 'Rejected' && project.status !== 'On Hold' && project.status}
                            </span>
                            {project.completedBy && (
                              <p className="text-xs text-slate-500 mt-1">
                                by {project.completedBy} on {project.completedAt?.toDate?.().toLocaleDateString() || 'Recently'}
                              </p>
                            )}
                          </div>
                        )}
                  </div>
                  
                  <div className="px-6 pb-4">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className={`w-full ${
                        project.status === 'Completed' || project.status === 'Rejected'
                          ? 'text-slate-400 cursor-not-allowed' 
                          : 'text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20'
                      }`}
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        // Prevent opening completed or rejected projects
                        if (project.status === 'Completed' || project.status === 'Rejected') {
                          alert(`This project is ${project.status.toLowerCase()} and cannot be opened.`);
                          return;
                        }
                        setSelectedProject(project); 
                        setViewMode('detail'); 
                      }}
                    >
                      {project.status === 'Completed' || project.status === 'Rejected' 
                        ? 'Project Completed/Rejected' 
                        : 'View Tasks & Details →'
                      }
                    </Button>
                  </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center p-12 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <FolderKanban size={48} className="mb-4 opacity-50" />
                <p>{isMember ? "No projects assigned to you yet." : "No projects found matching your criteria."}</p>
                <p className="text-sm mt-2">{isMember ? "Ask your admin to assign you to some projects." : "Try adjusting your search or filters"}</p>
              </div>
            )}
          </div>
          
          {/* Recent Tasks Overview */}
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4">{isMember ? "My Recent Tasks" : "Recent Tasks Across All Projects"}</h3>
            <div className="space-y-3">
              {memberProjectTasks.slice(0, 5).map(task => {
                const project = projects.find(p => p.id === task.projectId);
                const assignee = team.find(m => m.name === task.assignedTo);
                return (
                  <div key={task.id} className="flex items-start justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          task.status === 'Completed' ? 'bg-green-500' :
                          task.status === 'Approval Awaiting' ? 'bg-yellow-500' :
                          task.status === 'In Progress' ? 'bg-blue-500' :
                          task.status === 'To Do' ? 'bg-orange-500' :
                          'bg-slate-500'
                        }`}></div>
                        <div>
                          <h4 className="font-medium text-sm">{task.title}</h4>
                          <p className="text-xs text-slate-500">{project?.title}</p>
                        </div>
                      </div>
                      
                      {/* Assignment Info */}
                      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 ml-5">
                        <span className="font-medium">Assignment:</span>
                        <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded">
                          {task.createdBy || 'Unknown'} → {task.assignedTo || 'Unassigned'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      {assignee && !isMember && (
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[9px]">{assignee.avatar}</div>
                          {assignee.name.split(' ')[0]}
                        </div>
                      )}
                      <span className={`px-2 py-1 rounded text-xs ${
                        task.priority === 'High' ? 'bg-red-100 text-red-600' :
                        task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-green-100 text-green-600'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                );
              })}
              {memberProjectTasks.length === 0 && (
                <p className="text-center text-slate-400 py-4">{isMember ? "No tasks assigned to you in this project yet." : "No tasks in this project yet."}</p>
              )}
            </div>
          </Card>
        </div>
      )}

      {viewMode === 'list' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/50">
              <tr>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Project</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Progress</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Tasks</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Deadline</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredProjects.map(project => {
                const projectTasksCount = isMember ? 
                  tasks.filter(t => t.projectId === project.id && t.assignedTo === userName).length :
                  tasks.filter(t => t.projectId === project.id).length;
                return (
                  <tr key={project.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="p-4">
                      <div>
                        <h4 className="font-semibold">{project.title}</h4>
                        <p className="text-sm text-slate-500 line-clamp-1">{project.description}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        project.status === 'Active' ? 'bg-green-100 text-green-600' :
                        project.status === 'Completed' ? 'bg-blue-100 text-blue-600' :
                        'bg-red-100 text-red-600'
                      }`}>
                        {project.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                          <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full" style={{width: `${calculateProjectProgress(project.id)}%`}}></div>
                        </div>
                        <span className="text-sm">{calculateProjectProgress(project.id)}%</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm">{projectTasksCount}</td>
                    <td className="p-4 text-sm text-slate-500">
                      {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}
                    </td>
                    <td className="p-4">
                      <Button size="sm" onClick={() => { setSelectedProject(project); setViewMode('detail'); }}>
                        View
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {filteredProjects.length === 0 && (
                <tr><td colSpan="6" className="p-4 text-center text-slate-400">No projects found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {isEditMode && isAdminAuthenticated && (
        <Card className="max-w-2xl mx-auto p-8 w-full">
            <h3 className="text-xl font-bold mb-6">Edit Project</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Project Title" value={editProject.title} onChange={e => setEditProject({...editProject, title: e.target.value})} placeholder="e.g. Website Redesign" />
              <div className="mb-3">
                <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Priority</label>
                <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500" value={editProject.priority} onChange={e => setEditProject({...editProject, priority: e.target.value})}>
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>
            </div>
            <TextArea 
              label="Project Description" 
              value={editProject.desc} 
              onChange={e => setEditProject({...editProject, desc: e.target.value})} 
              placeholder="Provide a detailed description of the project, goals, scope, and requirements..." 
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="mb-3">
                <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Project Head</label>
                <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500" value={editProject.projectHead} onChange={e => setEditProject({...editProject, projectHead: e.target.value})}>
                  <option value="">Select Project Head (Optional)</option>
                  {team
                    .filter(m => m.status === 'Active')
                    .sort((a, b) => {
                      const levelOrder = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8', 'L9', 'L10'];
                      const aLevelIndex = levelOrder.indexOf(a.level) !== -1 ? levelOrder.indexOf(a.level) : 1000;
                      const bLevelIndex = levelOrder.indexOf(b.level) !== -1 ? levelOrder.indexOf(b.level) : 1000;
                      return aLevelIndex - bLevelIndex;
                    })
                    .map(member => (
                      <option key={member.id} value={member.fullName || member.name || member.firstName || member.email || `User-${member.id?.slice(-4)}`}>
                        {member.email || 'N/A'} ({member.employeeId || 'N/A'} - {member.fullName || member.name || member.firstName} - {member.level || 'No Level'})
                      </option>
                    ))}
                </select>
              </div>
              <Input label="Deadline" type="date" value={editProject.deadline} onChange={e => setEditProject({...editProject, deadline: e.target.value})} />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleUpdateProject}>Update Project</Button>
              <Button variant="ghost" onClick={() => setIsEditMode(false)}>Cancel</Button>
            </div>
        </Card>
      )}

      {viewMode === 'detail' && (selectedProject && (
          <div className="space-y-6">
              {/* Project Header with Stats */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <Card className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-2xl font-bold mb-2">{selectedProject.title}</h3>
                        <p className="text-slate-500 dark:text-slate-400 mb-4">{selectedProject.description || 'No description provided'}</p>
                        {selectedProject.projectHead && (
                          <div className="flex items-center gap-2 mb-4">
                            <div className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                              <User size={12} className="text-orange-600 dark:text-orange-400" />
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Project Head:</span>
                              <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">{selectedProject.projectHead}</span>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-4 text-sm">
                          <span className={`px-3 py-1 rounded-full font-medium ${
                            selectedProject.status === 'Active' ? 'bg-green-100 text-green-600' :
                            selectedProject.status === 'Completed' ? 'bg-blue-100 text-blue-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {selectedProject.status}
                          </span>
                          {selectedProject.priority && (
                            <span className={`px-3 py-1 rounded-full font-medium ${
                              selectedProject.priority === 'High' ? 'bg-red-100 text-red-600' :
                              selectedProject.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-green-100 text-green-600'
                            }`}>
                              {selectedProject.priority} Priority
                            </span>
                          )}
                          {selectedProject.deadline && (
                            <span className="text-slate-500">
                              Due: {new Date(selectedProject.deadline).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button variant="ghost" onClick={() => setViewMode('grid')}>
                        <X size={20} />
                      </Button>
                    </div>
                    
                    {/* Project Action Buttons - In Detail View */}
                    {canManageProject(selectedProject) && selectedProject.status !== 'Completed' && selectedProject.status !== 'Rejected' && (
                      <div className={`grid gap-2 mt-4 ${isAdminAuthenticated ? 'grid-cols-4' : 'grid-cols-3'}`}>
                        {/* Project Head Actions */}
                        {!isAdminAuthenticated && (selectedProject.projectHead === user?.displayName || selectedProject.projectHead === user?.email) && (
                          <>
                            {(!selectedProject.started || selectedProject.started === false) && selectedProject.status === 'Active' && (
                              <button
                                onClick={() => handleProjectStatusChange(selectedProject.id, 'In Progress', true)}
                                className="px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                              >
                                <Play size={16} />
                                Start Project
                              </button>
                            )}
                            {selectedProject.status === 'In Progress' && (
                              <div className="relative group">
                                <button
                                  onClick={() => handleProjectStatusChange(selectedProject.id, 'Submitted')}
                                  disabled={!areAllTasksCompleted(selectedProject.id)}
                                  className={`px-4 py-2 text-white text-sm rounded-lg flex items-center justify-center gap-2 transition-colors ${
                                    areAllTasksCompleted(selectedProject.id) 
                                      ? 'bg-blue-500 hover:bg-blue-600' 
                                      : 'bg-gray-400 cursor-not-allowed'
                                  }`}
                                  title={!areAllTasksCompleted(selectedProject.id) ? 'All tasks and subtasks must be completed before submitting the project' : 'Submit project for approval'}
                                >
                                  <Send size={16} />
                                  Submit Project
                                </button>
                                {!areAllTasksCompleted(selectedProject.id) && (
                                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                    All tasks and subtasks must be completed first
                                  </div>
                                )}
                              </div>
                            )}
                            {(selectedProject.status === 'Active' || selectedProject.status === 'In Progress' || selectedProject.status === 'On Hold') && (
                              <button
                                onClick={() => handleProjectStatusChange(selectedProject.id, selectedProject.status === 'On Hold' ? 'In Progress' : 'On Hold')}
                                className="px-4 py-2 bg-amber-500 text-white text-sm rounded-lg hover:bg-amber-600 transition-colors flex items-center justify-center gap-2"
                              >
                                {selectedProject.status === 'On Hold' ? <Play size={16} /> : <Pause size={16} />}
                                {selectedProject.status === 'On Hold' ? 'Resume' : 'Hold'}
                              </button>
                            )}
                          </>
                        )}
                        
                        {/* Admin Actions */}
                        {isAdminAuthenticated && (
                          <>
                            {(selectedProject.status === 'Active' || selectedProject.status === 'In Progress' || selectedProject.status === 'On Hold') && (
                              <button
                                onClick={() => handleProjectCompletion(selectedProject.id, selectedProject.status === 'On Hold' ? 'resume' : 'hold')}
                                className="px-4 py-2 bg-amber-500 text-white text-sm rounded-lg hover:bg-amber-600 transition-colors flex items-center justify-center gap-2"
                              >
                                {selectedProject.status === 'On Hold' ? <Play size={16} /> : <Pause size={16} />}
                                {selectedProject.status === 'On Hold' ? 'Resume' : 'Hold'}
                              </button>
                            )}
                            {selectedProject.status === 'Submitted' && (
                              <>
                                <button
                                  onClick={() => handleProjectCompletion(selectedProject.id, 'approve')}
                                  className="px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                                >
                                  <CheckCircle2 size={16} />
                                  Complete
                                </button>
                                <button
                                  onClick={() => handleProjectCompletion(selectedProject.id, 'reject')}
                                  className="px-4 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                                >
                                  <X size={16} />
                                  Reject
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleProjectDelete(selectedProject.id)}
                              className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                            >
                              <Trash2 size={16} />
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    )}
                    
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                        <div className="text-2xl font-bold text-orange-500">{calculateProjectProgress(selectedProject.id)}%</div>
                        <div className="text-sm text-slate-500">Progress</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-500">{memberProjectTasks.length}</div>
                        <div className="text-sm text-slate-500">Total Tasks</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                        <div className="text-2xl font-bold text-green-500">{memberProjectTasks.filter(t => t.status === 'Completed').length}</div>
                        <div className="text-sm text-slate-500">Completed</div>
                      </div>
                    </div>
                  </Card>
                </div>
                
                {/* Quick Actions */}
                <div className="space-y-4">
                  <Card className="p-6">
                    <h4 className="font-semibold mb-4">Quick Actions</h4>
                    <div className="space-y-2">
                      <Button variant="primary" icon={Plus} onClick={handleTaskButtonClick} className="w-full">
                        Add New Task
                      </Button>
                      <Button variant="ghost" className="w-full" onClick={handleEditProject} disabled={!isAdminAuthenticated || selectedProject.status === 'Completed' || selectedProject.status === 'Rejected'}>
                        Edit Project
                      </Button>
                      <Button variant="ghost" className="w-full" onClick={handleExportProject}>
                        Export Report
                      </Button>
                    </div>
                  </Card>
                  
                  <Card className="p-6">
                    <h4 className="font-semibold mb-4">Task Distribution</h4>
                    {(() => {
                      const projectStats = calculateProjectTaskStats(memberProjectTasks);
                      return (
                        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                          <table className="w-full">
                            <tbody>
                              <tr className="border-b border-slate-100 dark:border-slate-800">
                                <td className="px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 bg-blue-50 dark:bg-blue-900/20">
                                  Total Tasks
                                </td>
                                <td className="px-4 py-3 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20 text-right">
                                  {projectStats.totalTasks}
                                </td>
                              </tr>
                              <tr className="border-b border-slate-100 dark:border-slate-800">
                                <td className="px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 bg-green-50 dark:bg-green-900/20">
                                  Completed Tasks
                                </td>
                                <td className="px-4 py-3 text-sm font-semibold text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-900/20 text-right">
                                  {projectStats.completedTasks}
                                </td>
                              </tr>
                              <tr className="border-b border-slate-100 dark:border-slate-800">
                                <td className="px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 bg-orange-50 dark:bg-orange-900/20">
                                  Pending Main Tasks
                                </td>
                                <td className="px-4 py-3 text-sm font-semibold text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-900/20 text-right">
                                  {projectStats.pendingMainTasks}
                                </td>
                              </tr>
                              <tr>
                                <td className="px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 bg-purple-50 dark:bg-purple-900/20">
                                  Pending Subtasks
                                </td>
                                <td className="px-4 py-3 text-sm font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-900/20 text-right">
                                  {projectStats.pendingSubtasks}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                  </Card>
                </div>
              </div>

              {/* Tasks Section */}
              <Card className="p-6">
                  <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                          <h3 className="text-lg font-bold">Tasks ({memberProjectTasks.length})</h3>
                          <div className="flex gap-2">
                              <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded text-xs font-medium">
                                {memberProjectTasks.filter(t => t.status === 'To Do').length} To Do
                              </span>
                              <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded text-xs font-medium">
                                {memberProjectTasks.filter(t => t.status === 'In Progress').length} In Progress
                              </span>
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-600 rounded text-xs font-medium">
                                {memberProjectTasks.filter(t => t.status === 'Approval Awaiting').length} Submit
                              </span>
                              <span className="px-2 py-1 bg-green-100 text-green-600 rounded text-xs font-medium">
                                {memberProjectTasks.filter(t => t.status === 'Completed').length} Completed
                              </span>
                          </div>
                      </div>
                      {!isMember && <Button variant="primary" icon={Plus} onClick={handleTaskButtonClick}>Add Task</Button>}
                  </div>
                  <div className="space-y-4">
                      {memberProjectTasks.map(task => (<TaskItem 
                        key={task.id} 
                        task={task} 
                        team={team} 
                        onAddSubtask={(title, assignee) => addSubtask(task, title, assignee)} 
                        onToggleSubtask={(idx, status) => updateSubtask(task, idx, status)} 
                        onDelete={async () => await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id))}
                        onUpdateTaskStatus={updateTaskStatus}
                        isAdminAuthenticated={isAdminAuthenticated}
                        user={user}
                        projectStatus={selectedProject?.status}
                        projectHead={selectedProject?.projectHead}
                        getCurrentUserLevel={getCurrentUserLevel}
                        getFilteredTeamMembers={getFilteredTeamMembers}
                    />))}
                      {memberProjectTasks.length === 0 && <p className="text-center text-slate-400 py-10">{isMember ? "No tasks assigned to you in this project yet." : "No tasks in this project yet."}</p>}
                  </div>
              </Card>
          </div>
      ))}

      {isTaskModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
              <Card className="w-full max-w-md mx-4 sm:mx-auto p-4 sm:p-6 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg sm:text-xl font-bold">Add New Task</h3>
                      <button onClick={() => setIsTaskModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                  </div>
                  <Input label="Task Title" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} placeholder="What needs to be done?" />
                  <div className="mb-3">
                    <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Assign To</label>
                    <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500 text-sm sm:text-base" value={newTask.assignedTo} onChange={e => setNewTask({...newTask, assignedTo: e.target.value})}>
                        <option value="">Unassigned</option>
                        {getFilteredTeamMembers().map(m => (
                          <option key={m.id} value={m.fullName || m.name || m.firstName}>
                            {m.email || 'N/A'} ({m.employeeId || 'N/A'} - {m.fullName || m.name || m.firstName} - {m.level || 'No Level'})
                          </option>
                        ))}
                    </select>
                    {!isAdminAuthenticated && getCurrentUserLevel() && (
                      <p className="text-xs text-slate-500 mt-1">
                        You can assign tasks to members at level {getCurrentUserLevel()} or higher
                      </p>
                    )}
                    {!isAdminAuthenticated && !getCurrentUserLevel() && (
                      <p className="text-xs text-red-500 mt-1">
                        You need a level assigned to create tasks
                      </p>
                    )}
                  </div>
                  <div className="mb-6">
                    <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Priority</label>
                    <div className="flex gap-2 mt-1">
                        {['Low', 'Medium', 'High'].map(p => (<button key={p} onClick={() => setNewTask({...newTask, priority: p})} className={`flex-1 py-2 rounded-lg text-xs sm:text-sm border ${newTask.priority === p ? 'border-orange-500 text-orange-500 bg-orange-50 dark:bg-orange-900/20' : 'border-orange-200 dark:border-orange-700 text-slate-500'}`}>{p}</button>))}
                    </div>
                  </div>
                  <div className="flex gap-2"><Button className="flex-1 text-sm" onClick={handleCreateTask}>Add Task</Button><Button className="flex-1 text-sm" variant="ghost" onClick={() => setIsTaskModalOpen(false)}>Cancel</Button></div>
              </Card>
          </div>
      )}

      {/* Start Project Popup Modal */}
      {showStartProjectPopup && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
              <Card className="w-full max-w-md mx-4 sm:mx-auto p-4 sm:p-6 animate-in fade-in zoom-in duration-200">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white">Start Project Required</h3>
                      <button onClick={() => setShowStartProjectPopup(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                  </div>
                  
                  <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Play size={32} className="text-orange-600 dark:text-orange-400" />
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 mb-2">
                          You need to start the project before adding tasks.
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-500">
                          Once the project is started, you'll be able to create and assign tasks to team members.
                      </p>
                  </div>

                  <div className="flex gap-3">
                      <Button 
                          className="flex-1" 
                          onClick={handleStartProjectFromPopup}
                      >
                          Start Project & Add Task
                      </Button>
                      <Button 
                          className="flex-1" 
                          variant="ghost" 
                          onClick={() => setShowStartProjectPopup(false)}
                      >
                          Cancel
                      </Button>
                  </div>
              </Card>
          </div>
      )}

      {/* Completed Project Popup Modal */}
      {showCompletedProjectPopup && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
              <Card className="w-full max-w-md mx-4 sm:mx-auto p-4 sm:p-6 animate-in fade-in zoom-in duration-200">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white">Project Completed</h3>
                      <button onClick={() => setShowCompletedProjectPopup(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                  </div>
                  
                  <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                          <CheckCircle2 size={32} className="text-green-600 dark:text-green-400" />
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 mb-2">
                          This project has been completed.
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-500">
                          No new tasks can be added to a completed project.
                      </p>
                  </div>

                  <div className="flex gap-3">
                      <Button 
                          className="flex-1" 
                          onClick={() => setShowCompletedProjectPopup(false)}
                      >
                          OK
                      </Button>
                  </div>
              </Card>
          </div>
      )}
    </div>
  );
};

const TaskItem = ({ task, team, onAddSubtask, onToggleSubtask, onDelete, onUpdateTaskStatus, isAdminAuthenticated, user, projectStatus, projectHead, getCurrentUserLevel, getFilteredTeamMembers }) => {
    const [expanded, setExpanded] = useState(false);
    const [subInput, setSubInput] = useState('');
    const [subAssignee, setSubAssignee] = useState('');
    const assignee = team.find(m => m.name === task.assignedTo);
    
    // Check if task can be edited (project is not completed or rejected AND task is not completed)
    const isTaskEditable = projectStatus !== 'Completed' && projectStatus !== 'Rejected' && task.status !== 'Completed';
    
    // Debug logging for task completion
    console.log('🔧 Task Editability Check:', {
        taskTitle: task.title,
        taskStatus: task.status,
        projectStatus: projectStatus,
        isTaskEditable: isTaskEditable
    });

    const handleAddSub = () => { 
        if(!subInput) return; 
        if (!isTaskEditable) {
            if (task.status === 'Completed') {
                alert('Cannot add subtasks: Task is completed.');
            } else {
                alert('Cannot add subtasks: Project is completed or rejected.');
            }
            return;
        }
        if (!canModifyTask) {
            alert('Cannot add subtasks: Only assigned users can add subtasks.');
            return;
        }
        onAddSubtask(subInput, subAssignee); 
        setSubInput(''); 
        setSubAssignee(''); 
    };

    const handleStatusChange = async (newStatus) => {
        if (!isTaskEditable) {
            if (task.status === 'Completed') {
                alert('Cannot change task status: Task is completed.');
            } else {
                alert('Cannot change task status: Project is completed or rejected.');
            }
            return;
        }
        
        // Special handling for subtask-as-main-task
        if (task.isSubtaskAsMainTask) {
            const currentUserName = user?.displayName?.toString().trim();
            const subtaskAssignee = task.assignedTo?.toString().trim();
            
            // Only assigned person can start/ready their subtask
            const canModifySubtask = currentUserName === subtaskAssignee;
            
            const isSubtaskApprovalAction = (task.status === 'Approval Awaiting' && (newStatus === 'Completed' || newStatus === 'In Progress'));
            
            if (isSubtaskApprovalAction) {
                alert('Cannot approve/reject subtask: Only task assignees can approve/reject subtasks.');
                return;
            }
            
            if (!canModifySubtask) {
                alert('Cannot change subtask status: Only the assigned person can modify subtask status.');
                return;
            }
            
            // Update the original subtask status
            if (window.updateSubtaskStatus) {
                await window.updateSubtaskStatus(task.originalTaskId, task.originalSubtaskId, newStatus);
            }
            return;
        }
        
        // Check if user can perform this specific status change
        const isApprovalAction = (task.status === 'Approval Awaiting' && (newStatus === 'Completed' || newStatus === 'In Progress'));
        const canModify = canModifyTask;
        const canApprove = canApproveReject;
        
        if (isApprovalAction && !canApprove) {
            alert('Cannot approve/reject task: Only task creators or admins can approve/reject tasks.');
            return;
        }
        
        if (!isApprovalAction && !canModify) {
            alert('Cannot change task status: Only assigned users or admins can modify tasks.');
            return;
        }
        
        if (onUpdateTaskStatus) {
            await onUpdateTaskStatus(task.id, newStatus);
        }
    };

    // Handle subtask status changes
    const handleSubtaskStatusChange = async (subtaskId, newStatus) => {
        if (!isTaskEditable) {
            alert('Cannot change subtask status: Task is completed.');
            return;
        }
        
        // Find the subtask to check permissions
        const subtask = task.subtasks?.find(st => st.id === subtaskId);
        if (!subtask) return;
        
        const currentUserName = user?.displayName?.toString().trim();
        const subtaskAssignee = subtask.assignedTo?.toString().trim();
        
        // Only the assigned person can modify subtask status (Start/Ready)
        // Admin and task assignee can only approve/reject, not start/ready
        const canModifySubtask = isAdminAuthenticated || currentUserName === subtaskAssignee;
        
        // Check if user can approve/reject this subtask (subtask creator or task assignee)
        const subtaskCreatedBy = subtask.createdBy?.toString().trim();
        const taskAssignee = task.assignedTo?.toString().trim();
        const canApproveSubtask = isAdminAuthenticated || 
                                  (subtaskCreatedBy && currentUserName === subtaskCreatedBy) ||
                                  (!subtaskCreatedBy && currentUserName === taskAssignee);
        
        const isSubtaskApprovalAction = (subtask.status === 'Approval Awaiting' && (newStatus === 'Completed' || newStatus === 'In Progress'));
        
        if (isSubtaskApprovalAction && !canApproveSubtask) {
            alert('Cannot approve/reject subtask: Only subtask creators or task assignees can approve/reject subtasks.');
            return;
        }
        
        // For non-approval actions (Start/Ready), only the assigned person can do it
        if (!isSubtaskApprovalAction && !canModifySubtask) {
            alert('Cannot change subtask status: Only the assigned person can modify subtask status.');
            return;
        }
        
        // Call the subtask status update function
        if (window.updateSubtaskStatus) {
            await window.updateSubtaskStatus(task.id, subtaskId, newStatus);
        }
    };

    const needsApproval = task.status === 'Approval Awaiting';
    const isCompleted = task.status === 'Completed';
    
    // Check if current user can modify this task (only task assignee for status changes)
    const currentUserName = user?.displayName?.toString().trim();
    const taskAssignee = task.assignedTo?.toString().trim();
    const taskCreatedBy = task.createdBy?.toString().trim();
    const canModifyTask = currentUserName === taskAssignee;
    
    // Check if current user can delete this task (only task creator)
    const canDeleteTask = currentUserName === taskCreatedBy;
    
    // Check if current user can approve/reject (only task creator)
    // If createdBy is undefined (old task), fallback to project head for approval
    const canApproveReject = (taskCreatedBy && currentUserName === taskCreatedBy) ||
                              (!taskCreatedBy && projectHead && currentUserName === projectHead.toString().trim());
    
    // Debug logging
    console.log('🔍 Task Permission Check:', {
        taskTitle: task.title,
        taskAssignee: taskAssignee,
        taskCreatedBy: taskCreatedBy,
        currentUserName: currentUserName,
        isAdminAuthenticated: isAdminAuthenticated,
        canModifyTask: canModifyTask,
        canApproveReject: canApproveReject,
        isTaskEditable: isTaskEditable,
        taskStatus: task.status
    });

    const canApprove = canModifyTask && isTaskEditable;

    return (
        <Card className={`border-l-4 ${isCompleted ? 'border-l-green-500' : needsApproval ? 'border-l-yellow-500' : task.isSubtaskAsMainTask ? 'border-l-blue-500' : 'border-l-orange-500'}`}>
            <div className="p-4 flex items-center gap-4">
                <button 
                    onClick={() => {
                        console.log('Arrow clicked - before toggle');
                        setExpanded(prev => {
                            console.log('Previous state:', prev);
                            const newState = !prev;
                            console.log('New state:', newState);
                            return newState;
                        });
                        console.log('Arrow clicked - after toggle');
                    }} 
                    className="text-slate-400 hover:text-orange-500"
                >
                    {expanded === true ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </button>
                <div className="flex-1">
                    <h4 className={`font-semibold text-slate-800 dark:text-white ${isCompleted ? 'line-through text-slate-400' : ''}`}>
                        {task.isSubtaskAsMainTask ? (
                            <>
                                <span className="text-blue-600">📋 {task.title}</span>
                                <div className="text-sm font-normal text-slate-600 mt-1">From: {task.parentTaskTitle}</div>
                            </>
                        ) : (
                            task.title
                        )}
                    </h4>
                    
                    {/* Assignment Info */}
                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-medium">Assignment:</span>
                        <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded">
                            {task.createdBy || 'Unknown'} → {task.assignedTo || 'Unassigned'}
                        </span>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span className={`px-2 py-0.5 rounded-full font-medium ${
                            task.status === 'Completed' ? 'bg-green-100 text-green-600' :
                            task.status === 'Approval Awaiting' ? 'bg-yellow-100 text-yellow-600' :
                            task.status === 'In Progress' ? 'bg-blue-100 text-blue-600' :
                            task.status === 'To Do' ? 'bg-orange-100 text-orange-600' :
                            'bg-slate-100 text-slate-600'
                        }`}>
                            {task.status}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full ${task.priority === 'High' ? 'bg-red-100 text-red-600' : task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'}`}>{task.priority}</span>
                        {assignee && <span className="flex items-center gap-1"><div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[10px]">{assignee.avatar}</div>{assignee.name}</span>}
                        {task.isSubtaskAsMainTask && (
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-600 font-medium">
                                Subtask
                            </span>
                        )}
                        {!task.isSubtaskAsMainTask && <span>{task.subtasks?.length || 0} Subtasks</span>}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* Status change buttons */}
                    {canModifyTask && isTaskEditable && (
                        <div className="flex gap-1">
                            {task.status === 'To Do' && (
                                <button 
                                    onClick={() => handleStatusChange('In Progress')}
                                    className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                                >
                                    Start
                                </button>
                            )}
                            {task.status === 'In Progress' && (
                                <button 
                                    onClick={() => handleStatusChange('Approval Awaiting')}
                                    className="text-xs bg-yellow-100 text-yellow-600 px-2 py-1 rounded hover:bg-yellow-200 transition-colors"
                                >
                                    Submit
                                </button>
                            )}
                        </div>
                    )}
                    
                    {/* Approval/Rejection buttons for task creator */}
                    {needsApproval && canApproveReject && (
                        <div className="flex gap-1">
                            <button 
                                onClick={() => handleStatusChange('Completed')}
                                className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded hover:bg-green-200 transition-colors"
                            >
                                Approve
                            </button>
                            <button 
                                onClick={() => handleStatusChange('In Progress')}
                                className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded hover:bg-red-200 transition-colors"
                            >
                                Reject
                            </button>
                        </div>
                    )}
                    <button onClick={() => {
                    if (!isTaskEditable) {
                        if (task.status === 'Completed') {
                            alert('Cannot delete task: Task is completed.');
                        } else {
                            alert('Cannot delete task: Project is completed or rejected.');
                        }
                        return;
                    }
                    if (!canDeleteTask) {
                        alert('Cannot delete task: Only task creators can delete tasks.');
                        return;
                    }
                    onDelete();
                }} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                </div>
            </div>
            {/* Simple expanded content - only show for regular tasks, not subtask-as-main-task */}
            {expanded && !task.isSubtaskAsMainTask && (
                <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700 bg-gray-50 dark:bg-gray-800">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Task expanded: {task.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        Subtasks: {task.subtasks?.length || 0}
                    </p>
                    
                    {/* Display existing subtasks */}
                    {task.subtasks && task.subtasks.length > 0 && (
                        <div className="mt-3 space-y-2">
                            {task.subtasks.map((subtask, index) => (
                                <div key={subtask.id || index} className="flex items-center justify-between text-sm bg-white dark:bg-gray-700 p-2 rounded">
                                    <div className="flex items-center gap-2">
                                        <input 
                                            type="checkbox" 
                                            checked={subtask.done || false}
                                            onChange={() => {
                                                console.log('🔍 Subtask Checkbox Click:', {
                                                    taskTitle: task.title,
                                                    subtaskTitle: subtask.title,
                                                    currentUser: user?.displayName?.toString().trim(),
                                                    taskAssignee: task.assignedTo?.toString().trim(),
                                                    subtaskAssignee: subtask.assignedTo?.toString().trim(),
                                                    isAdminAuthenticated: isAdminAuthenticated,
                                                    isTaskEditable: isTaskEditable
                                                });
                                                
                                                if (!isTaskEditable) {
                                                    if (task.status === 'Completed') {
                                                        alert('Cannot toggle subtask: Task is completed.');
                                                    } else {
                                                        alert('Cannot toggle subtask: Project is completed or rejected.');
                                                    }
                                                    return;
                                                }
                                                // Allow task assignee, subtask assignee, or admin to modify subtasks
                                                const currentUserName = user?.displayName?.toString().trim();
                                                const taskAssignee = task.assignedTo?.toString().trim();
                                                const subtaskAssignee = subtask.assignedTo?.toString().trim();
                                                const canModifySubtask = isAdminAuthenticated || 
                                                                         currentUserName === taskAssignee || 
                                                                         currentUserName === subtaskAssignee;
                                                
                                                console.log('🔍 Permission Check:', {
                                                    canModifySubtask: canModifySubtask,
                                                    currentUserName: currentUserName,
                                                    taskAssignee: taskAssignee,
                                                    subtaskAssignee: subtaskAssignee
                                                });
                                                
                                                if (!canModifySubtask) {
                                                    alert('Cannot toggle subtask: Only assigned users, task assignees, or admins can modify subtasks.');
                                                    return;
                                                }
                                                onToggleSubtask && onToggleSubtask(index, !subtask.done);
                                            }}
                                            className="w-4 h-4"
                                        />
                                        <div className="flex-1">
                                            <span className={subtask.done ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-300'}>
                                                {subtask.title}
                                            </span>
                                            {/* Subtask status badge */}
                                            <div className="mt-1">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                                    subtask.status === 'Completed' ? 'bg-green-100 text-green-600' :
                                                    subtask.status === 'Approval Awaiting' ? 'bg-yellow-100 text-yellow-600' :
                                                    subtask.status === 'In Progress' ? 'bg-blue-100 text-blue-600' :
                                                    subtask.status === 'To Do' ? 'bg-orange-100 text-orange-600' :
                                                    'bg-slate-100 text-slate-600'
                                                }`}>
                                                    {subtask.status || 'To Do'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {subtask.assignedTo && (
                                            <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                                                {subtask.assignedTo}
                                            </span>
                                        )}
                                        {/* Subtask workflow buttons */}
                                        <div className="flex gap-1">
                                            {/* Start button - ONLY for assigned person */}
                                            {subtask.status === 'To Do' && (
                                                (() => {
                                                    const currentUserName = user?.displayName?.toString().trim();
                                                    const subtaskAssignee = subtask.assignedTo?.toString().trim();
                                                    const canStart = currentUserName === subtaskAssignee;
                                                    
                                                    if (canStart) {
                                                        return (
                                                            <button 
                                                                onClick={() => handleSubtaskStatusChange(subtask.id, 'In Progress')}
                                                                className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                                                            >
                                                                Start
                                                            </button>
                                                        );
                                                    }
                                                    return null;
                                                })()
                                            )}
                                            {/* Ready button - ONLY for assigned person */}
                                            {subtask.status === 'In Progress' && (
                                                (() => {
                                                    const currentUserName = user?.displayName?.toString().trim();
                                                    const subtaskAssignee = subtask.assignedTo?.toString().trim();
                                                    const canReady = currentUserName === subtaskAssignee;
                                                    
                                                    if (canReady) {
                                                        return (
                                                            <button 
                                                                onClick={() => handleSubtaskStatusChange(subtask.id, 'Approval Awaiting')}
                                                                className="text-xs bg-yellow-100 text-yellow-600 px-2 py-1 rounded hover:bg-yellow-200 transition-colors"
                                                            >
                                                                Submit
                                                            </button>
                                                        );
                                                    }
                                                    return null;
                                                })()
                                            )}
                                            {/* Approve/Reject buttons - ONLY for task assignee or subtask creator */}
                                            {subtask.status === 'Approval Awaiting' && (
                                                (() => {
                                                    const currentUserName = user?.displayName?.toString().trim();
                                                    const subtaskCreatedBy = subtask.createdBy?.toString().trim();
                                                    const taskAssignee = task.assignedTo?.toString().trim();
                                                    const canApprove = isAdminAuthenticated || 
                                                                      (subtaskCreatedBy && currentUserName === subtaskCreatedBy) ||
                                                                      (!subtaskCreatedBy && currentUserName === taskAssignee);
                                                    
                                                    if (canApprove) {
                                                        return (
                                                            <>
                                                                <button 
                                                                    onClick={() => handleSubtaskStatusChange(subtask.id, 'Completed')}
                                                                    className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded hover:bg-green-200 transition-colors"
                                                                >
                                                                    Approve
                                                                </button>
                                                                <button 
                                                                    onClick={() => handleSubtaskStatusChange(subtask.id, 'In Progress')}
                                                                    className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded hover:bg-red-200 transition-colors"
                                                                >
                                                                    Reject
                                                                </button>
                                                            </>
                                                        );
                                                    }
                                                    return null;
                                                })()
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    
                    {/* Only show subtask input section if task is editable */}
                    {isTaskEditable && (
                    <div className="mt-3 flex gap-2">
                        <input 
                            type="text" 
                            placeholder="Add subtask..." 
                            className="flex-1 px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                            value={subInput}
                            onChange={e => setSubInput(e.target.value)}
                        />
                        <select 
                            className="px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                            value={subAssignee}
                            onChange={e => setSubAssignee(e.target.value)}
                        >
                            <option value="">Assign to...</option>
                            {getFilteredTeamMembers && getFilteredTeamMembers().map(member => (
                                <option key={member.id} value={member.fullName || member.name || member.firstName}>
                                    {member.email || 'N/A'} ({member.employeeId || 'N/A'} - {member.fullName || member.name || member.firstName} - {member.level || 'No Level'})
                                </option>
                            ))}
                        </select>
                        {getCurrentUserLevel && !isAdminAuthenticated && getCurrentUserLevel() && (
                            <p className="text-xs text-slate-500 mt-1">
                                Can assign to level {getCurrentUserLevel()} or higher
                            </p>
                        )}
                        {getCurrentUserLevel && !isAdminAuthenticated && !getCurrentUserLevel() && (
                            <p className="text-xs text-red-500 mt-1">
                                Need a level to assign subtasks
                            </p>
                        )}
                        <button 
                            onClick={handleAddSub}
                            className="px-3 py-1.5 text-sm bg-orange-500 text-white rounded hover:bg-orange-600"
                        >
                            Add
                        </button>
                    </div>
                    )}
                </div>
            )}
            
            {/* Special expanded content for subtask-as-main-task */}
            {expanded && task.isSubtaskAsMainTask && (
                <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700 bg-gray-50 dark:bg-gray-800">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        This is a subtask from: {task.parentTaskTitle}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        Project: {task.projectTitle}
                    </p>
                </div>
            )}
            
            {/* Debug indicator */}
            {expanded && (
                <div className="px-4 py-2 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 text-sm">
                    🟡 Expanded state is: {expanded.toString()}
                </div>
            )}
        </Card>
    );
};

const TeamView = ({ team, tasks, isAdminAuthenticated }) => {
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [inviteData, setInviteData] = useState({ name: '', email: '', role: 'Member' });
    const [selectedMember, setSelectedMember] = useState(null);
    const [levelEditModal, setLevelEditModal] = useState({ isOpen: false, memberId: null, memberName: '', currentLevel: '', newLevel: 'L1' });
    const [levelApprovalModal, setLevelApprovalModal] = useState({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' });
    const [teamSearchTerm, setTeamSearchTerm] = useState('');
    
    // Employee ID generation for TeamView
    const [nextEmployeeId, setNextEmployeeId] = useState(1001);
    
    // Get next available ID number from database or calculate from existing team members
    const getNextEmployeeIdNumber = async () => {
      try {
        // Try to get the next ID from a dedicated collection
        const counterRef = doc(db, 'artifacts', appId, 'public', 'counters', 'employeeId');
        const counterDoc = await getDoc(counterRef);
        
        if (counterDoc.exists()) {
          const nextNumber = counterDoc.data().nextNumber;
          console.log('📊 TeamView - Found next Employee ID number in database:', nextNumber);
          // Ensure we start from at least 1001
          return nextNumber >= 1001 ? nextNumber : 1001;
        } else {
          // If no counter exists, calculate from existing team members
          const existingIds = team
            .filter(member => member.employeeId)
            .map(member => {
              const match = member.employeeId.match(/(\d+)$/);
              return match ? parseInt(match[1]) : 0;
            })
            .filter(num => num > 0);
          
          const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 1000;
          const nextNumber = maxId >= 1001 ? maxId + 1 : 1001;
          
          // Save to database for persistence
          await setDoc(counterRef, {
            nextNumber: nextNumber,
            lastUpdated: serverTimestamp()
          });
          
          console.log('📊 TeamView - Calculated next Employee ID number from existing members:', nextNumber);
          return nextNumber;
        }
      } catch (error) {
        console.warn('⚠️ TeamView - Error getting Employee ID counter:', error);
        // Fallback to local calculation
        const existingIds = team
          .filter(member => member.employeeId)
          .map(member => {
            const match = member.employeeId.match(/(\d+)$/);
            return match ? parseInt(match[1]) : 0;
          })
          .filter(num => num > 0);
        
        const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 1000;
        return maxId >= 1001 ? maxId + 1 : 1001;
      }
    };
    
    // Generate employee ID based on lastName + sequential number
    const generateEmployeeId = async (lastName) => {
      const cleanLastName = lastName.toUpperCase().replace(/[^A-Z]/g, '');
      const nextNumber = await getNextEmployeeIdNumber();
      const employeeId = `${cleanLastName}${nextNumber}`;
      
      console.log(`🆔 TeamView - Generating ID: ${cleanLastName} + ${nextNumber} = ${employeeId}`);
      
      // Update the counter in database for next time
      try {
        const counterRef = doc(db, 'artifacts', appId, 'public', 'counters', 'employeeId');
        await setDoc(counterRef, {
          nextNumber: nextNumber + 1,
          lastUpdated: serverTimestamp()
        });
        console.log(`💾 TeamView - Updated counter to: ${nextNumber + 1}`);
      } catch (error) {
        console.warn('⚠️ TeamView - Error updating Employee ID counter:', error);
      }
      
      return employeeId;
    };
    
    const handleCreateEmployeeId = async (memberId) => {
        const member = team.find(m => m.id === memberId);
        if (!member || member.employeeId) return;
        
        const lastName = member.fullName?.split(' ').pop() || member.name?.split(' ').pop() || 'USER';
        const employeeId = await generateEmployeeId(lastName);
        
        console.log('🔧 TeamView - Creating employee ID for member:', member.name || member.fullName);
        console.log('🔧 TeamView - Before update - Status:', member.status, 'Employee ID:', member.employeeId);
        
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId), {
            employeeId: employeeId,
            // Don't change status - keep it as Pending
            // Don't set level - wait for approval
            idGeneratedAt: serverTimestamp(),
            idGeneratedBy: 'Admin'
        });
        
        console.log('✅ TeamView - Employee ID created (still pending approval):', employeeId);
    };
    
    const handleConfirmApproval = async () => {
        const { memberId, selectedLevel } = levelApprovalModal;
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId), {
            status: 'Active',
            verifiedAt: serverTimestamp(),
            verifiedBy: 'Admin',
            level: selectedLevel,
            levelAssignedAt: serverTimestamp(),
            levelAssignedBy: 'Admin'
        });
        
        console.log('✅ TeamView - Member approved with level:', selectedLevel);
        setLevelApprovalModal({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' });
    };

    // Calculate efficiency for each member
    const calculateMemberEfficiency = (memberName) => {
        if (!tasks || !memberName) return { efficiency: 0, total: 0, completed: 0 };
        
        const memberNameStr = memberName.toString().trim();
        
        // Get all tasks assigned to this member (main tasks)
        const memberMainTasks = tasks.filter(t => t.assignedTo === memberNameStr);
        
        // Get all subtasks assigned to this member
        const memberSubtasks = [];
        tasks.forEach(task => {
            if (task.subtasks) {
                const subtasksForMember = task.subtasks.filter(st => st.assignedTo === memberNameStr);
                memberSubtasks.push(...subtasksForMember);
            }
        });
        
        // Calculate performance
        const completedMainTasks = memberMainTasks.filter(t => t.status === 'Completed');
        const completedSubtasks = memberSubtasks.filter(st => st.status === 'Completed' || st.done === true);
        
        const totalTasks = memberMainTasks.length + memberSubtasks.length;
        const totalCompleted = completedMainTasks.length + completedSubtasks.length;
        const efficiency = totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;
        
        return { efficiency, total: totalTasks, completed: totalCompleted };
    };

    const handleInvite = async () => {
        if(!inviteData.name || !inviteData.email) return;
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), {
            name: inviteData.name,
            email: inviteData.email,
            role: inviteData.role,
            avatar: inviteData.name.substring(0, 2).toUpperCase(),
            status: 'Invited',
            createdAt: serverTimestamp()
        });
        setIsInviteOpen(false);
        setInviteData({ name: '', email: '', role: 'Member' });
    };

    // Level editing functions
    const handleEditLevel = (member) => {
        setLevelEditModal({
            isOpen: true,
            memberId: member.id,
            memberName: member.name || member.fullName,
            currentLevel: member.level || 'Not Assigned',
            newLevel: member.level || 'L1'
        });
    };

    const handleUpdateLevel = async () => {
        const { memberId, newLevel } = levelEditModal;
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId), {
            level: newLevel,
            levelUpdatedAt: serverTimestamp(),
            levelUpdatedBy: 'Admin' // You might want to get the actual admin user
        });
        
        // Close modal
        setLevelEditModal({ isOpen: false, memberId: null, memberName: '', currentLevel: '', newLevel: 'L1' });
    };

    const getLevelNumber = (level) => {
        const match = level?.toString().trim().match(/L(\d+)/i);
        return match ? parseInt(match[1], 10) : Number.POSITIVE_INFINITY;
    };

    const sortedFilteredTeam = team
        .filter(member => {
            const q = teamSearchTerm.trim().toLowerCase();
            if (!q) return true;
            const name = (member.firstName || member.name || member.fullName || '').toString().toLowerCase();
            const email = (member.email || '').toString().toLowerCase();
            const employeeId = (member.employeeId || '').toString().toLowerCase();
            const level = (member.level || '').toString().toLowerCase();
            return name.includes(q) || email.includes(q) || employeeId.includes(q) || level.includes(q);
        })
        .sort((a, b) => {
            const aLevel = getLevelNumber(a.level);
            const bLevel = getLevelNumber(b.level);
            if (aLevel !== bLevel) return aLevel - bLevel;
            const aName = (a.firstName || a.name || a.fullName || '').toString();
            const bName = (b.firstName || b.name || b.fullName || '').toString();
            return aName.localeCompare(bName);
        });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Team Members</h2>
                <Button icon={UserPlus} onClick={() => setIsInviteOpen(true)}>Invite Member</Button>
            </div>

            <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    type="text"
                    placeholder="Search team members by name, email, employee ID, level..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                    value={teamSearchTerm}
                    onChange={e => setTeamSearchTerm(e.target.value)}
                />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedFilteredTeam.map(member => {
                    const efficiency = calculateMemberEfficiency(member.firstName || member.name || member.fullName);
                    return (
                        <Card key={member.id} className="p-6 flex items-center gap-4 hover:border-orange-300 transition-colors cursor-pointer group">
                            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xl font-bold text-slate-500 dark:text-slate-300 group-hover:bg-orange-100 group-hover:text-orange-600 transition-colors">
                                {member.avatar}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-lg">{member.firstName || member.name || member.fullName}</h3>
                                <p className="text-slate-500 text-sm">{member.role}</p>
                                <p className="text-xs text-slate-400">{member.email}</p>
                                {member.employeeId && (
                                    <p className="text-xs font-medium text-orange-600 dark:text-orange-400 mt-1">Employee ID: {member.employeeId}</p>
                                )}
                                {member.level && (
                                    <div className="flex items-center gap-2 mt-1">
                                        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">Level: {member.level}</p>
                                        <button
                                            onClick={() => handleEditLevel(member)}
                                            className="text-xs text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                                            title="Edit Level"
                                        >
                                            <Edit size={12} />
                                        </button>
                                    </div>
                                )}
                                {!member.level && (
                                    <div className="flex items-center gap-2 mt-1">
                                        <p className="text-xs font-medium text-slate-400">Level: Not Assigned</p>
                                        <button
                                            onClick={() => handleEditLevel(member)}
                                            className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 transition-colors"
                                            title="Assign Level"
                                        >
                                            <Edit size={12} />
                                        </button>
                                    </div>
                                )}
                                
                                {/* Efficiency Badge */}
                                {efficiency.total > 0 && (
                                    <div className="mt-2 flex items-center gap-2">
                                        <span className="text-xs text-slate-500">Efficiency:</span>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                            efficiency.efficiency >= 80 ? 'bg-green-100 text-green-600' :
                                            efficiency.efficiency >= 60 ? 'bg-yellow-100 text-yellow-600' :
                                            'bg-red-100 text-red-600'
                                        }`}>
                                            {efficiency.efficiency}%
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            ({efficiency.completed}/{efficiency.total} tasks)
                                        </span>
                                    </div>
                                )}
                                
                                {efficiency.total === 0 && (
                                    <div className="mt-2">
                                        <span className="text-xs text-slate-400">No tasks assigned</span>
                                    </div>
                                )}
                                
                                {/* Password Display for Admins */}
                                {isAdminAuthenticated && (
                                    <div className="mt-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-slate-500">Password:</span>
                                            {member.password ? (
                                                <>
                                                    <span className="px-2 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-mono rounded border border-red-200 dark:border-red-700">
                                                        {member.password}
                                                    </span>
                                                    <button
                                                        onClick={() => {
                                                            navigator.clipboard.writeText(member.password);
                                                            alert('Password copied to clipboard!');
                                                        }}
                                                        className="text-xs text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                                                        title="Copy Password"
                                                    >
                                                        <Copy size={10} />
                                                    </button>
                                                </>
                                            ) : (
                                                <span className="px-2 py-1 bg-gray-50 dark:bg-gray-900/20 text-gray-500 dark:text-gray-400 text-xs italic rounded border border-gray-200 dark:border-gray-700">
                                                    No password stored
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}
                                
                                {/* Employee ID Creation Button */}
                                {!member.employeeId && (
                                    <div className="mt-2">
                                        <button
                                            onClick={() => handleCreateEmployeeId(member.id)}
                                            className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-full transition-colors"
                                        >
                                            Create ID
                                        </button>
                                    </div>
                                )}
                                
                                {/* Approve Button - Only show if has employee ID but still pending */}
                                {member.employeeId && member.status === 'Pending' && (
                                    <div className="mt-2">
                                        <button
                                            onClick={() => {
                                                setLevelApprovalModal({
                                                    isOpen: true,
                                                    memberId: member.id,
                                                    memberName: member.name || member.fullName,
                                                    selectedLevel: 'L1'
                                                });
                                            }}
                                            className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white text-xs rounded-full transition-colors"
                                        >
                                            Approve
                                        </button>
                                    </div>
                                )}
                                
                                {member.status === 'Invited' && <span className="mt-2 inline-block px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">Invited</span>}
                                {member.status === 'Pending' && <span className="mt-2 inline-block px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full">Pending</span>}
                                {member.status === 'Active' && <span className="mt-2 inline-block px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Active</span>}
                            </div>
                            <button
                                onClick={() => setSelectedMember(member)}
                                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-orange-100 dark:hover:bg-orange-900/30 text-slate-600 dark:text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                                title="View Profile"
                            >
                                <User size={16} />
                            </button>
                        </Card>
                    );
                })}
            </div>

            {sortedFilteredTeam.length === 0 && (
                <div className="text-center text-slate-400 py-8">No members found.</div>
            )}

            {isInviteOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
                    <Card className="w-full max-w-md mx-4 sm:mx-auto p-4 sm:p-6 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg sm:text-xl font-bold">Invite New Member</h3>
                            <button onClick={() => setIsInviteOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                        </div>
                        <Input label="Name" value={inviteData.name} onChange={e => setInviteData({...inviteData, name: e.target.value})} placeholder="Jane Doe" />
                        <Input label="Email" value={inviteData.email} onChange={e => setInviteData({...inviteData, email: e.target.value})} placeholder="jane@example.com" />
                        <div className="mb-4">
                            <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Role</label>
                            <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 text-sm sm:text-base" value={inviteData.role} onChange={e => setInviteData({...inviteData, role: e.target.value})}>
                                <option>Product Manager</option>
                                <option>Frontend Dev</option>
                                <option>Backend Dev</option>
                                <option>Designer</option>
                                <option>Member</option>
                            </select>
                        </div>
                        <Button className="w-full text-sm" onClick={handleInvite}>Send Invitation</Button>
                    </Card>
                </div>
            )}

            {/* Profile Modal */}
            {selectedMember && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
                    <Card className="w-full max-w-2xl mx-4 sm:mx-auto p-6 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold">Team Member Profile</h3>
                            <button 
                                onClick={() => setSelectedMember(null)}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Profile Header */}
                            <div className="flex items-center gap-6 p-6 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                                    {selectedMember.avatar}
                                </div>
                                <div className="flex-1">
                                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{selectedMember.name}</h2>
                                    <p className="text-lg text-slate-600 dark:text-slate-400 mb-1">{selectedMember.role}</p>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                            selectedMember.status === 'Active' 
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                : selectedMember.status === 'Invited'
                                                ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                : 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400'
                                        }`}>
                                            {selectedMember.status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                        <Mail size={18} className="text-orange-500" />
                                        Contact Information
                                    </h4>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <Mail size={16} className="text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                                                <p className="text-sm font-medium text-slate-800 dark:text-white">{selectedMember.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <div className="w-4 h-4 bg-slate-300 dark:bg-slate-600 rounded-full"></div>
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Phone</p>
                                                <p className="text-sm font-medium text-slate-800 dark:text-white">
                                                    {selectedMember.phone || '+91 XXXXX XXXXX'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                        <Calendar size={18} className="text-orange-500" />
                                        Employment Details
                                    </h4>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <Calendar size={16} className="text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Joined Date</p>
                                                <p className="text-sm font-medium text-slate-800 dark:text-white">
                                                    {selectedMember.joinedDate || new Date(selectedMember.createdAt?.toDate?.() || Date.now()).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <div className="w-4 h-4 bg-slate-300 dark:bg-slate-600 rounded-full"></div>
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Employee ID</p>
                                                <p className="text-sm font-medium text-slate-800 dark:text-white">
                                                    {selectedMember.employeeId || `EMP${String(selectedMember.id || '000').slice(-4).toUpperCase()}`}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Additional Details */}
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                    <StickyNote size={18} className="text-orange-500" />
                                    Additional Information
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Department</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                                            {selectedMember.department || 'Engineering'}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Location</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                                            {selectedMember.location || 'Chennai, India'}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Skills</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                                            {selectedMember.skills || 'React, JavaScript, Node.js'}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Reporting To</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                                            {selectedMember.reportingTo || 'Project Manager'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Bio */}
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                    <FileText size={18} className="text-orange-500" />
                                    Bio
                                </h4>
                                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        {selectedMember.bio || `Experienced ${selectedMember.role?.toLowerCase() || 'team member'} with a passion for delivering high-quality work. Collaborative team player dedicated to achieving project goals and maintaining excellent communication with stakeholders.`}
                                    </p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                                <button className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2">
                                    <Mail size={16} />
                                    Send Message
                                </button>
                                <button className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2">
                                    <Edit size={16} />
                                    Edit Profile
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
            
            {/* Level Edit Modal */}
            {levelEditModal.isOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
                    <Card className="w-full max-w-md mx-4 sm:mx-auto p-4 sm:p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg sm:text-xl font-bold">Edit Employee Level</h3>
                            <button 
                                onClick={() => setLevelEditModal({ isOpen: false, memberId: null, memberName: '', currentLevel: '', newLevel: 'L1' })} 
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X size={20}/>
                            </button>
                        </div>
                        
                        <div className="mb-4">
                            <p className="text-sm text-slate-600 mb-2">
                                Employee: <span className="font-semibold text-slate-800">{levelEditModal.memberName}</span>
                            </p>
                            <p className="text-xs text-slate-500">
                                Current Level: <span className="font-medium">{levelEditModal.currentLevel}</span>
                            </p>
                        </div>
                        
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                New Level
                            </label>
                            <select 
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-orange-500"
                                value={levelEditModal.newLevel}
                                onChange={(e) => setLevelEditModal(prev => ({ ...prev, newLevel: e.target.value }))}
                            >
                                {[...Array(10)].map((_, i) => {
                                    const level = `L${i + 1}`;
                                    const descriptions = {
                                        'L1': 'Level 1',
                                        'L2': 'Level 2',
                                        'L3': 'Level 3',
                                        'L4': 'Level 4',
                                        'L5': 'Level 5',
                                        'L6': 'Level 6',
                                        'L7': 'Level 7',
                                        'L8': 'Level 8',
                                        'L9': 'Level 9',
                                        'L10': 'Level 10'
                                    };
                                    return (
                                        <option key={level} value={level}>
                                            {level} - {descriptions[level]}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                        
                        <div className="flex gap-3">
                            <Button 
                                variant="secondary" 
                                onClick={() => setLevelEditModal({ isOpen: false, memberId: null, memberName: '', currentLevel: '', newLevel: 'L1' })}
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                            <Button 
                                onClick={handleUpdateLevel}
                                className="flex-1 bg-blue-500 hover:bg-blue-600"
                            >
                                Update Level
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
            
            {/* Level Approval Modal */}
            {levelApprovalModal.isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold mb-4">Approve {levelApprovalModal.memberName}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                            Select the level for this team member:
                        </p>
                        <select 
                            className="w-full p-2 border rounded-lg mb-4 dark:bg-slate-700 dark:border-slate-600"
                            value={levelApprovalModal.selectedLevel}
                            onChange={(e) => setLevelApprovalModal({...levelApprovalModal, selectedLevel: e.target.value})}
                        >
                            <option value="L1">Level 1 (Junior)</option>
                            <option value="L2">Level 2 (Junior)</option>
                            <option value="L3">Level 3 (Mid-Level)</option>
                            <option value="L4">Level 4 (Mid-Level)</option>
                            <option value="L5">Level 5 (Senior)</option>
                            <option value="L6">Level 6 (Senior)</option>
                            <option value="L7">Level 7 (Lead)</option>
                            <option value="L8">Level 8 (Lead)</option>
                            <option value="L9">Level 9 (Manager)</option>
                            <option value="L10">Level 10 (Admin)</option>
                        </select>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setLevelApprovalModal({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' })}
                                className="flex-1 px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleConfirmApproval}
                                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                            >
                                Approve with {levelApprovalModal.selectedLevel}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const AttendanceView = ({ attendance, user }) => {
    const today = new Date().toLocaleDateString();
    // Check for an active session for this user today (no checkout time)
    const activeSession = attendance.find(a => a.userId === user?.uid && a.date === today && !a.checkOutTime);
    // Determine if user has checked in at all today (for UI feedback)
    const _hasCheckedInToday = attendance.some(a => a.userId === user?.uid && a.date === today);

    const visibleAttendance = attendance.filter(a => a.userId === user?.uid);

    const parseTimeToMinutes = (timeString) => {
        if (!timeString) return null;
        const raw = timeString.toString().trim();
        const match = raw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
        if (!match) return null;
        let hours = parseInt(match[1], 10);
        const minutes = parseInt(match[2], 10);
        const meridiem = match[4]?.toUpperCase() || null;
        if (minutes < 0 || minutes > 59) return null;
        if (meridiem) {
            if (hours < 1 || hours > 12) return null;
            if (hours === 12) hours = 0;
            if (meridiem === 'PM') hours += 12;
        } else {
            if (hours < 0 || hours > 23) return null;
        }
        return hours * 60 + minutes;
    };

    const buildDailySummaryRows = (logs) => {
        const byDate = logs.reduce((acc, log) => {
            const dateKey = log.date || 'Unknown';
            const inMin = parseTimeToMinutes(log.checkInTime);
            const outMin = log.checkOutTime ? parseTimeToMinutes(log.checkOutTime) : null;
            if (inMin === null || outMin === null) {
                if (!acc[dateKey]) acc[dateKey] = { date: dateKey, totalMinutes: 0 };
                return acc;
            }
            const rawMinutes = outMin - inMin;
            const sessionMinutes = rawMinutes >= 0 ? rawMinutes : (outMin + 24 * 60) - inMin;
            if (!acc[dateKey]) acc[dateKey] = { date: dateKey, totalMinutes: 0 };
            acc[dateKey].totalMinutes += sessionMinutes;
            return acc;
        }, {});

        return Object.values(byDate)
            .map(row => {
                const totalHours = row.totalMinutes / 60;
                return {
                    date: row.date,
                    totalHours,
                    status: totalHours >= 8 ? 'Green' : 'Red'
                };
            })
            .sort((a, b) => {
                const aDate = new Date(a.date);
                const bDate = new Date(b.date);
                if (!Number.isNaN(aDate.getTime()) && !Number.isNaN(bDate.getTime())) {
                    return bDate - aDate;
                }
                return (b.date || '').localeCompare(a.date || '');
            });
    };

    const downloadCsv = (filename, rows) => {
        const header = 'Date,Total Hours,Status\n';
        const body = rows.map(r => `${r.date},${r.totalHours.toFixed(2)},${r.status}`).join('\n');
        const csvContent = header + body + '\n';

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDownloadMyAttendanceReport = () => {
        const rows = buildDailySummaryRows(visibleAttendance);
        downloadCsv(`attendance-report-${(user?.displayName || 'user').toString().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`, rows);
    };

    const handleAttendanceToggle = async () => {
        if (!user) return;

        if (activeSession) {
            // Check Out Logic
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'attendance', activeSession.id), {
                checkOutTime: new Date().toLocaleTimeString(),
                status: 'Completed'
            });
        } else {
            // Check In Logic - Allow multiple check-ins if previous ones are closed (or restrict to one per day if preferred, currently allows multiple sessions)
            await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'attendance'), {
                userId: user.uid,
                userName: user.displayName || "User",
                date: today,
                checkInTime: new Date().toLocaleTimeString(),
                checkOutTime: null,
                createdAt: serverTimestamp(),
                status: 'Working'
            });
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <Card className="p-8 text-center bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 border-orange-100 dark:border-orange-900/20">
                <h2 className="text-3xl font-bold mb-2">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</h2>
                <p className="text-slate-500 mb-8">{new Date().toDateString()}</p>
                
                <button 
                    onClick={handleAttendanceToggle}
                    className={`
                        w-48 h-48 rounded-full border-8 text-xl font-bold shadow-[0_0_40px_rgba(249,115,22,0.3)] transition-all transform hover:scale-105 flex flex-col items-center justify-center
                        ${activeSession
                            ? 'border-red-500 bg-red-50 text-red-600' 
                            : 'border-green-500 bg-green-50 text-green-600'
                        }
                    `}
                >
                    <span>{activeSession ? "Check Out" : "Check In"}</span>
                    {activeSession && <span className="text-xs font-normal mt-2">Since {activeSession.checkInTime}</span>}
                </button>
                <p className="mt-4 text-slate-500">
                    {activeSession ? "You are currently working." : "You are not checked in."}
                </p>
            </Card>

            <div>
                <h3 className="text-xl font-bold mb-4">Team Attendance Log</h3>
                <div className="flex justify-end mb-3">
                    <Button variant="ghost" onClick={handleDownloadMyAttendanceReport}>Download Report</Button>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/50">
                            <tr>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">User</th>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">In</th>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Out</th>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {visibleAttendance.map(log => (
                                <tr key={log.id}>
                                    <td className="p-4 text-sm">{log.date}</td>
                                    <td className="p-4 text-sm font-medium">{log.userName}</td>
                                    <td className="p-4 text-sm text-slate-500">{log.checkInTime}</td>
                                    <td className="p-4 text-sm text-slate-500">{log.checkOutTime || '--:--'}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs ${log.checkOutTime ? 'bg-slate-100 text-slate-600' : 'bg-green-100 text-green-600'}`}>
                                            {log.checkOutTime ? 'Completed' : 'Working'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {visibleAttendance.length === 0 && (
                                <tr><td colSpan="5" className="p-4 text-center text-slate-400">No attendance records yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const LeaveView = ({ user, leaves }) => {
    const [request, setRequest] = useState({ type: '', from: '', to: '', reason: '' });
    
    const handleSubmit = async () => {
        if(!request.type || !request.from || !request.to) return;
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'leaves'), {
            userId: user.uid,
            userName: user.displayName,
            ...request,
            status: 'Pending',
            createdAt: serverTimestamp()
        });
        setRequest({ type: '', from: '', to: '', reason: '' });
    };

    const myLeaves = leaves.filter(l => l.userId === user?.uid);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="p-6 lg:col-span-1 h-fit">
                <h3 className="text-lg font-bold mb-4">Request Leave</h3>
                <Input label="Leave Type" value={request.type} onChange={e => setRequest({...request, type: e.target.value})} placeholder="e.g. Sick, Casual, Vacation" />
                <div className="grid grid-cols-2 gap-4">
                    <Input label="From" type="date" value={request.from} onChange={e => setRequest({...request, from: e.target.value})} />
                    <Input label="To" type="date" value={request.to} onChange={e => setRequest({...request, to: e.target.value})} />
                </div>
                <Input label="Reason" value={request.reason} onChange={e => setRequest({...request, reason: e.target.value})} placeholder="Brief explanation..." />
                <Button className="w-full mt-2" onClick={handleSubmit}>Submit Request</Button>
            </Card>

            <Card className="p-6 lg:col-span-2">
                <h3 className="text-lg font-bold mb-4">My Leave History</h3>
                <div className="space-y-4">
                    {myLeaves.map(leave => (
                        <div key={leave.id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
                            <div>
                                <h4 className="font-semibold">{leave.type}</h4>
                                <p className="text-sm text-slate-500">{leave.from} - {leave.to}</p>
                                <p className="text-xs text-slate-400 mt-1">{leave.reason}</p>
                            </div>
                            <span className={`px-3 py-1 text-sm font-medium rounded-full ${leave.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{leave.status}</span>
                        </div>
                    ))}
                    {myLeaves.length === 0 && <p className="text-center text-slate-400 text-sm py-4">No recent leave history.</p>}
                </div>
            </Card>
        </div>
    );
};

const NotesView = ({ user }) => {
    const [notes, setNotes] = useState([]);
    const [input, setInput] = useState('');
    useEffect(() => {
        if(!user) return;
        const q = query(collection(db, 'artifacts', appId, 'users', user.uid, 'notes'), orderBy('createdAt', 'desc'));
        const unsub = onSnapshot(q, snap => setNotes(snap.docs.map(d => ({id: d.id, ...d.data()}))));
        return unsub;
    }, [user]);
    const addNote = async () => {
        if(!input.trim()) return;
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'notes'), { content: input, createdAt: serverTimestamp() });
        setInput('');
    };
    const deleteNote = async (id) => { await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'notes', id)); };

    return (
        <div className="h-full flex flex-col max-w-3xl mx-auto">
            <Card className="p-4 mb-6">
                <textarea className="w-full bg-transparent resize-none focus:outline-none min-h-[100px] text-lg placeholder-slate-400" placeholder="Type a note here..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => {if(e.ctrlKey && e.key === 'Enter') addNote()}} />
                <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100 dark:border-slate-700"><span className="text-xs text-slate-400">Ctrl + Enter to save</span><Button onClick={addNote} size="sm">Save Note</Button></div>
            </Card>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pb-4">
                {notes.map(note => (
                    <div key={note.id} className="group relative bg-yellow-50 dark:bg-yellow-900/10 p-4 rounded-xl border border-yellow-100 dark:border-yellow-900/30">
                         <p className="whitespace-pre-wrap text-slate-800 dark:text-slate-200">{note.content}</p>
                         <button onClick={() => deleteNote(note.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity"><Trash2 size={16} /></button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const SettingsView = ({ isDarkMode, setIsDarkMode, onLogout }) => (
    <div className="max-w-2xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold mb-6">Settings</h2>
        <Card className="p-6 flex items-center justify-between">
            <div><h3 className="font-semibold">Appearance</h3><p className="text-sm text-slate-500">Switch between light and dark themes</p></div>
            <button onClick={() => setIsDarkMode(!isDarkMode)} className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${isDarkMode ? 'bg-orange-500' : 'bg-slate-200'}`}><div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`} /></button>
        </Card>
        <Card className="p-6">
            <h3 className="font-semibold mb-4 text-red-500">Danger Zone</h3><p className="text-sm text-slate-500 mb-4">Logout of your session.</p><Button variant="danger" icon={LogOut} onClick={onLogout}>Logout</Button>
        </Card>
    </div>
);


const AdminView = ({ team, leaves, attendance, projects, tasks, user, onAdminLogout }) => {
    const [activeAdminTab, setActiveAdminTab] = useState('overview');
    const [_selectedMember, _setSelectedMember] = useState(null);
    const [nextEmployeeId, setNextEmployeeId] = useState(1001);
    const [levelApprovalModal, setLevelApprovalModal] = useState({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' });
    const [memberSearchTerm, setMemberSearchTerm] = useState('');
    const [attendanceMemberSearchTerm, setAttendanceMemberSearchTerm] = useState('');
    const [selectedAttendanceMemberId, setSelectedAttendanceMemberId] = useState(null);
    
    const pendingLeaves = leaves.filter(l => l.status === 'Pending');
    const unverifiedMembers = team.filter(m => m.status === 'Invited' || m.status === 'Pending');
    const _todayAttendance = attendance.filter(a => a.date === new Date().toLocaleDateString());

    const getLevelNumber = (level) => {
        const match = level?.toString().trim().match(/L(\d+)/i);
        return match ? parseInt(match[1], 10) : Number.POSITIVE_INFINITY;
    };

    const sortedFilteredTeam = team
        .filter(member => {
            const q = memberSearchTerm.trim().toLowerCase();
            if (!q) return true;
            const name = (member.name || member.fullName || '').toString().toLowerCase();
            const email = (member.email || '').toString().toLowerCase();
            const employeeId = (member.employeeId || '').toString().toLowerCase();
            const level = (member.level || '').toString().toLowerCase();
            return name.includes(q) || email.includes(q) || employeeId.includes(q) || level.includes(q);
        })
        .sort((a, b) => {
            const aLevel = getLevelNumber(a.level);
            const bLevel = getLevelNumber(b.level);
            if (aLevel !== bLevel) return aLevel - bLevel;
            const aName = (a.name || a.fullName || '').toString();
            const bName = (b.name || b.fullName || '').toString();
            return aName.localeCompare(bName);
        });

    const attendanceMembersSortedFiltered = team
        .filter(member => {
            const q = attendanceMemberSearchTerm.trim().toLowerCase();
            if (!q) return true;
            const name = (member.name || member.fullName || '').toString().toLowerCase();
            const email = (member.email || '').toString().toLowerCase();
            const employeeId = (member.employeeId || '').toString().toLowerCase();
            const level = (member.level || '').toString().toLowerCase();
            return name.includes(q) || email.includes(q) || employeeId.includes(q) || level.includes(q);
        })
        .sort((a, b) => {
            const aLevel = getLevelNumber(a.level);
            const bLevel = getLevelNumber(b.level);
            if (aLevel !== bLevel) return aLevel - bLevel;
            const aName = (a.name || a.fullName || '').toString();
            const bName = (b.name || b.fullName || '').toString();
            return aName.localeCompare(bName);
        });

    const selectedAttendanceMember = team.find(m => m.id === selectedAttendanceMemberId) || null;
    const selectedAttendanceLogs = selectedAttendanceMember?.uid
        ? attendance.filter(a => a.userId === selectedAttendanceMember.uid)
        : [];

    const parseTimeToMinutes = (timeString) => {
        if (!timeString) return null;
        const raw = timeString.toString().trim();
        const match = raw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
        if (!match) return null;
        let hours = parseInt(match[1], 10);
        const minutes = parseInt(match[2], 10);
        const meridiem = match[4]?.toUpperCase() || null;
        if (minutes < 0 || minutes > 59) return null;
        if (meridiem) {
            if (hours < 1 || hours > 12) return null;
            if (hours === 12) hours = 0;
            if (meridiem === 'PM') hours += 12;
        } else {
            if (hours < 0 || hours > 23) return null;
        }
        return hours * 60 + minutes;
    };

    const selectedAttendanceDailySummary = selectedAttendanceLogs.reduce((acc, log) => {
        const dateKey = log.date || 'Unknown';
        const inMin = parseTimeToMinutes(log.checkInTime);
        const outMin = log.checkOutTime ? parseTimeToMinutes(log.checkOutTime) : null;
        if (inMin === null || outMin === null) {
            if (!acc[dateKey]) {
                acc[dateKey] = { date: dateKey, totalMinutes: 0 };
            }
            return acc;
        }

        const rawMinutes = outMin - inMin;
        const sessionMinutes = rawMinutes >= 0 ? rawMinutes : (outMin + 24 * 60) - inMin;
        if (!acc[dateKey]) {
            acc[dateKey] = { date: dateKey, totalMinutes: 0 };
        }
        acc[dateKey].totalMinutes += sessionMinutes;
        return acc;
    }, {});

    const selectedAttendanceDailyRows = Object.values(selectedAttendanceDailySummary)
        .map(row => {
            const totalHours = row.totalMinutes / 60;
            return {
                ...row,
                totalHours,
                isGreen: totalHours >= 8
            };
        })
        .sort((a, b) => {
            const aDate = new Date(a.date);
            const bDate = new Date(b.date);
            if (!Number.isNaN(aDate.getTime()) && !Number.isNaN(bDate.getTime())) {
                return bDate - aDate;
            }
            return (b.date || '').localeCompare(a.date || '');
        });

    const selectedAttendanceGreenDays = selectedAttendanceDailyRows.filter(r => r.isGreen).length;
    const selectedAttendanceRedDays = selectedAttendanceDailyRows.filter(r => !r.isGreen).length;

    const downloadCsv = (filename, header, rows) => {
        const body = rows.join('\n');
        const csvContent = header + body + '\n';
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const buildDailySummaryRows = (logs) => {
        const byDate = logs.reduce((acc, log) => {
            const dateKey = log.date || 'Unknown';
            const inMin = parseTimeToMinutes(log.checkInTime);
            const outMin = log.checkOutTime ? parseTimeToMinutes(log.checkOutTime) : null;
            if (inMin === null || outMin === null) {
                if (!acc[dateKey]) acc[dateKey] = { date: dateKey, totalMinutes: 0 };
                return acc;
            }
            const sessionMinutes = Math.max(0, outMin - inMin);
            if (!acc[dateKey]) acc[dateKey] = { date: dateKey, totalMinutes: 0 };
            acc[dateKey].totalMinutes += sessionMinutes;
            return acc;
        }, {});

        return Object.values(byDate)
            .map(row => {
                const totalHours = row.totalMinutes / 60;
                return {
                    date: row.date,
                    totalHours,
                    status: totalHours >= 8 ? 'Green' : 'Red'
                };
            })
            .sort((a, b) => {
                const aDate = new Date(a.date);
                const bDate = new Date(b.date);
                if (!Number.isNaN(aDate.getTime()) && !Number.isNaN(bDate.getTime())) {
                    return bDate - aDate;
                }
                return (b.date || '').localeCompare(a.date || '');
            });
    };

    const handleDownloadSelectedAttendanceReport = () => {
        if (!selectedAttendanceMember) return;
        const rows = buildDailySummaryRows(selectedAttendanceLogs);
        const header = 'Date,Total Hours,Status\n';
        const lines = rows.map(r => `${r.date},${r.totalHours.toFixed(2)},${r.status}`);
        downloadCsv(
            `attendance-report-${(selectedAttendanceMember.name || selectedAttendanceMember.fullName || 'member').toString().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`,
            header,
            lines
        );
    };

    const handleDownloadAllAttendanceReport = () => {
        const header = 'Member,Email,Employee ID,Level,Date,Total Hours,Status\n';
        const lines = team.flatMap(member => {
            const memberLogs = member.uid ? attendance.filter(a => a.userId === member.uid) : [];
            const dailyRows = buildDailySummaryRows(memberLogs);
            if (dailyRows.length === 0) return [];
            return dailyRows.map(r => {
                const name = (member.name || member.fullName || '').toString().replace(/\"/g, '""');
                const email = (member.email || '').toString().replace(/\"/g, '""');
                const employeeId = (member.employeeId || '').toString().replace(/\"/g, '""');
                const level = (member.level || '').toString().replace(/\"/g, '""');
                return `"${name}","${email}","${employeeId}","${level}",${r.date},${r.totalHours.toFixed(2)},${r.status}`;
            });
        });

        downloadCsv(
            `attendance-report-all-${new Date().toISOString().split('T')[0]}.csv`,
            header,
            lines
        );
    };

    // Generate employee ID based on lastName + sequential number starting from 1001
    const generateEmployeeId = (lastName) => {
        const cleanLastName = lastName.toUpperCase().replace(/[^A-Z]/g, '');
        const employeeId = `${cleanLastName}${nextEmployeeId}`;
        setNextEmployeeId(prev => prev + 1);
        return employeeId;
    };

    // REMOVED problematic useEffect that was overriding database counter
    // The database-based system should handle all ID generation
    
    const adminTabs = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'members', label: 'Member Verification', icon: Users },
        { id: 'leaves', label: 'Leave Approval', icon: CalendarDays },
        { id: 'attendance', label: 'Attendance Mgmt', icon: Clock },
        { id: 'activity', label: 'Activity Logs', icon: StickyNote }
    ];

    const handleUserApproval = async (memberId, action) => {
        if (action === 'Approved') {
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId), {
                status: 'Active',
                verifiedAt: serverTimestamp(),
                verifiedBy: user.displayName
            });
        } else if (action === 'Rejected') {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId));
        }
    };

    const handleCreateEmployeeId = async (memberId) => {
        const member = team.find(m => m.id === memberId);
        if (!member || member.employeeId) return;
        
        const lastName = member.fullName?.split(' ').pop() || member.name?.split(' ').pop() || 'USER';
        const employeeId = generateEmployeeId(lastName);
        
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId), {
            employeeId: employeeId,
            status: 'Active', // Also approve the user
            level: 'L1', // Set default level
            verifiedAt: serverTimestamp(),
            verifiedBy: user.displayName,
            levelAssignedAt: serverTimestamp(),
            levelAssignedBy: user.displayName,
            idGeneratedAt: serverTimestamp(),
            idGeneratedBy: user.displayName
        });
        
        console.log('✅ Admin Panel: Employee ID created and user approved:', employeeId);
    };

    const handleApproveMember = async (memberId) => {
        const member = team.find(m => m.id === memberId);
        if (member) {
            setLevelApprovalModal({
                isOpen: true,
                memberId: memberId,
                memberName: member.name || member.fullName,
                selectedLevel: 'L1'
            });
        }
    };

    const handleConfirmApproval = async () => {
        const { memberId, selectedLevel } = levelApprovalModal;
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId), {
            status: 'Active',
            verifiedAt: serverTimestamp(),
            verifiedBy: user.displayName,
            level: selectedLevel,
            levelAssignedAt: serverTimestamp(),
            levelAssignedBy: user.displayName
        });
        
        // Close modal
        setLevelApprovalModal({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' });
    };

    const handleRejectMember = async (memberId) => {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId));
    };

    const handleLeaveAction = async (leaveId, action) => {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leaves', leaveId), {
            status: action,
            approvedBy: user.displayName,
            approvedAt: serverTimestamp()
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold">Admin Panel</h2>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Shield size={16} />
                        <span>Administrator Access</span>
                    </div>
                    <Button variant="ghost" icon={LogOut} onClick={onAdminLogout}>
                        Logout Admin
                    </Button>
                </div>
            </div>

            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
                {adminTabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveAdminTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                            activeAdminTab === tab.id
                                ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeAdminTab === 'overview' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatsCard title="Total Members" value={team.length} icon={Users} color="blue" />
                        <StatsCard title="Pending Verifications" value={unverifiedMembers.length} icon={Shield} color="orange" />
                        <StatsCard title="Pending Leaves" value={pendingLeaves.length} icon={CalendarDays} color="yellow" />
                        <StatsCard title="Active Projects" value={projects.filter(p => p.status === 'Active').length} icon={FolderKanban} color="green" />
                    </div>
                    
                    {/* Pending Approval Widget */}
                    {unverifiedMembers.length > 0 && (
                        <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Pending Employee Approvals</h3>
                                <span className="text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full">
                                    {unverifiedMembers.length} Pending
                                </span>
                            </div>
                            <div className="space-y-3">
                                {unverifiedMembers.slice(0, 3).map(member => (
                                    <div key={member.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-sm">
                                                {member.avatar}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-sm">{member.name || member.fullName}</h4>
                                                <p className="text-xs text-slate-500">{member.email}</p>
                                                <p className="text-xs font-medium text-orange-600 dark:text-orange-400">
                                                    ID: {member.employeeId || 'Not Generated'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                member.status === 'Pending' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {member.status}
                                            </span>
                                            {!member.employeeId && (
                                                <Button 
                                                    size="sm" 
                                                    onClick={() => handleCreateEmployeeId(member.id)}
                                                    className="bg-blue-500 hover:bg-blue-600 text-xs"
                                                >
                                                    Create ID
                                                </Button>
                                            )}
                                            <Button 
                                                size="sm" 
                                                onClick={() => handleApproveMember(member.id)}
                                                className="bg-green-500 hover:bg-green-600 text-xs"
                                                disabled={!member.employeeId}
                                            >
                                                Approve
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                {unverifiedMembers.length > 3 && (
                                    <div className="text-center pt-2">
                                        <button 
                                            onClick={() => setActiveAdminTab('members')}
                                            className="text-orange-600 hover:text-orange-700 text-sm font-medium"
                                        >
                                            View All {unverifiedMembers.length} Pending Members →
                                        </button>
                                    </div>
                                )}
                            </div>
                        </Card>
                    )}
                </div>
            )}

            {activeAdminTab === 'members' && (
                <Card className="p-6">
                    <h3 className="text-xl font-bold mb-4">Member Verification</h3>
                    <div className="relative mb-4">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search members by name, email, employee ID, level..."
                            className="w-full pl-10 pr-4 py-2 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                            value={memberSearchTerm}
                            onChange={e => setMemberSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="space-y-4">
                        {sortedFilteredTeam.map(member => (
                            <div key={member.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold">
                                        {member.avatar}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold">{member.name || member.fullName}</h4>
                                        <p className="text-sm text-slate-500">{member.email}</p>
                                        <p className="text-xs text-slate-400">Role: {member.role}</p>
                                        <p className="text-xs font-medium text-orange-600 dark:text-orange-400">
                                            Employee ID: {member.employeeId || 'Not Generated'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        member.status === 'Active' 
                                            ? 'bg-green-100 text-green-700' 
                                            : member.status === 'Pending'
                                            ? 'bg-orange-100 text-orange-700'
                                            : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {member.status}
                                    </span>
                                    {(member.status === 'Invited' || member.status === 'Pending') && (
                                        <>
                                            {!member.employeeId && (
                                                <Button 
                                                    size="sm" 
                                                    onClick={() => handleCreateEmployeeId(member.id)}
                                                    className="bg-blue-500 hover:bg-blue-600"
                                                >
                                                    Create ID
                                                </Button>
                                            )}
                                            <Button 
                                                size="sm" 
                                                onClick={() => handleApproveMember(member.id)}
                                                className="bg-green-500 hover:bg-green-600"
                                                disabled={!member.employeeId}
                                            >
                                                Approve
                                            </Button>
                                            <Button 
                                                size="sm" 
                                                variant="danger"
                                                onClick={() => handleRejectMember(member.id)}
                                            >
                                                Reject
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                        {sortedFilteredTeam.length === 0 && (
                            <p className="text-center text-slate-400 py-8">No members found.</p>
                        )}
                    </div>
                </Card>
            )}

            {activeAdminTab === 'leaves' && (
                <Card className="p-6">
                    <h3 className="text-xl font-bold mb-4">Leave Approval</h3>
                    <div className="space-y-4">
                        {leaves.map(leave => (
                            <div key={leave.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                                <div>
                                    <h4 className="font-semibold">{leave.type} - {leave.userName}</h4>
                                    <p className="text-sm text-slate-500">{leave.from} to {leave.to}</p>
                                    <p className="text-xs text-slate-400 mt-1">{leave.reason}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        leave.status === 'Approved' 
                                            ? 'bg-green-100 text-green-700'
                                            : leave.status === 'Rejected'
                                            ? 'bg-red-100 text-red-700'
                                            : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {leave.status}
                                    </span>
                                    {leave.status === 'Pending' && (
                                        <>
                                            <Button 
                                                size="sm" 
                                                onClick={() => handleLeaveAction(leave.id, 'Approved')}
                                                className="bg-green-500 hover:bg-green-600"
                                            >
                                                Approve
                                            </Button>
                                            <Button 
                                                size="sm" 
                                                variant="danger"
                                                onClick={() => handleLeaveAction(leave.id, 'Rejected')}
                                            >
                                                Reject
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                        {leaves.length === 0 && (
                            <p className="text-center text-slate-400 py-8">No leave requests found.</p>
                        )}
                    </div>
                </Card>
            )}

            {activeAdminTab === 'attendance' && (
                <Card className="p-6">
                    <h3 className="text-xl font-bold mb-4">Attendance Management</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-1">
                            <div className="relative mb-3">
                                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search members..."
                                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                                    value={attendanceMemberSearchTerm}
                                    onChange={e => setAttendanceMemberSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
                                <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Team Members</span>
                                    {selectedAttendanceMemberId && (
                                        <Button size="sm" variant="ghost" onClick={() => setSelectedAttendanceMemberId(null)}>
                                            Clear
                                        </Button>
                                    )}
                                </div>
                                <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
                                    {attendanceMembersSortedFiltered.map(member => (
                                        <div key={member.id} className="p-3 flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold">
                                                        {member.avatar}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-semibold truncate">{member.name || member.fullName}</div>
                                                        <div className="text-xs text-slate-500 truncate">{member.email}</div>
                                                        <div className="text-xs text-slate-500 truncate">
                                                            {member.employeeId ? `ID: ${member.employeeId}` : 'ID: Not Generated'}
                                                        </div>
                                                        <div className="text-xs text-slate-500 truncate">
                                                            {member.level ? `Level: ${member.level}` : 'Level: Not Assigned'}
                                                        </div>
                                                        <div className="text-xs text-slate-500 truncate">Status: {member.status}</div>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button size="sm" onClick={() => setSelectedAttendanceMemberId(member.id)}>
                                                View
                                            </Button>
                                        </div>
                                    ))}
                                    {attendanceMembersSortedFiltered.length === 0 && (
                                        <div className="p-4 text-center text-slate-400">No members found.</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
                                <div className="p-4 border-b border-slate-200 dark:border-slate-700">
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <h4 className="font-bold text-slate-800 dark:text-white">
                                                {selectedAttendanceMember ? `${selectedAttendanceMember.name || selectedAttendanceMember.fullName}'s Attendance` : 'Attendance Details'}
                                            </h4>
                                            <p className="text-xs text-slate-500">
                                                {selectedAttendanceMember ? 'Showing selected member logs' : 'Select a member to view attendance'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button size="sm" variant="ghost" onClick={handleDownloadAllAttendanceReport}>Download All</Button>
                                            {selectedAttendanceMember && (
                                                <Button size="sm" onClick={handleDownloadSelectedAttendanceReport}>Download</Button>
                                            )}
                                        </div>
                                        {selectedAttendanceMember && (
                                            <div className="flex items-center gap-2">
                                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                                                    Green: {selectedAttendanceGreenDays}
                                                </span>
                                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                                                    Red: {selectedAttendanceRedDays}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {selectedAttendanceMember ? (
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 dark:bg-slate-900/50">
                                            <tr>
                                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
                                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Total Hours</th>
                                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                            {selectedAttendanceDailyRows.map(row => (
                                                <tr key={row.date}>
                                                    <td className="p-4 text-sm">{row.date}</td>
                                                    <td className="p-4 text-sm text-slate-700 dark:text-slate-200">
                                                        {row.totalHours.toFixed(2)}h
                                                    </td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded text-xs font-semibold ${row.isGreen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                            {row.isGreen ? '>= 8 Hours' : '< 8 Hours'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                            {selectedAttendanceDailyRows.length === 0 && (
                                                <tr><td colSpan="3" className="p-4 text-center text-slate-400">No attendance records found for this member.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="p-6 text-center text-slate-400">Choose a member from the left to view their attendance.</div>
                                )}
                            </div>
                        </div>
                    </div>
                </Card>
            )}

            {activeAdminTab === 'activity' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="p-6">
                        <h3 className="text-lg font-bold mb-4">Recent Project Activity</h3>
                        <div className="space-y-3">
                            {projects.slice(0, 5).map(project => (
                                <div key={project.id} className="flex items-center justify-between text-sm">
                                    <span className="font-medium">{project.title}</span>
                                    <span className="text-slate-500">{project.status}</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                    <Card className="p-6">
                        <h3 className="text-lg font-bold mb-4">Recent Task Activity</h3>
                        <div className="space-y-3">
                            {tasks.slice(0, 5).map(task => (
                                <div key={task.id} className="flex items-center justify-between text-sm">
                                    <span className="font-medium">{task.title}</span>
                                    <span className="text-slate-500">{task.status}</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            )}
            
            {/* Level Selection Modal for Employee Approval */}
            {levelApprovalModal.isOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
                    <Card className="w-full max-w-md mx-4 sm:mx-auto p-4 sm:p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg sm:text-xl font-bold">Assign Employee Level</h3>
                            <button 
                                onClick={() => setLevelApprovalModal({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' })} 
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X size={20}/>
                            </button>
                        </div>
                        
                        <div className="mb-4">
                            <p className="text-sm text-slate-600 mb-2">
                                Approving: <span className="font-semibold text-slate-800">{levelApprovalModal.memberName}</span>
                            </p>
                            <p className="text-xs text-slate-500">
                                Select the appropriate level for this employee (L1 = Entry Level, L10 = Senior Executive)
                            </p>
                        </div>
                        
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                Employee Level
                            </label>
                            <select 
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-orange-500"
                                value={levelApprovalModal.selectedLevel}
                                onChange={(e) => setLevelApprovalModal(prev => ({ ...prev, selectedLevel: e.target.value }))}
                            >
                                {[...Array(10)].map((_, i) => {
                                    const level = `L${i + 1}`;
                                    const descriptions = {
                                        'L1': 'Level 1',
                                        'L2': 'Level 2',
                                        'L3': 'Level 3',
                                        'L4': 'Level 4',
                                        'L5': 'Level 5',
                                        'L6': 'Level 6',
                                        'L7': 'Level 7',
                                        'L8': 'Level 8',
                                        'L9': 'Level 9',
                                        'L10': 'Level 10'
                                    };
                                    return (
                                        <option key={level} value={level}>
                                            {level} - {descriptions[level]}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                        
                        <div className="flex gap-3">
                            <Button 
                                variant="secondary" 
                                onClick={() => setLevelApprovalModal({ isOpen: false, memberId: null, memberName: '', selectedLevel: 'L1' })}
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                            <Button 
                                onClick={handleConfirmApproval}
                                className="flex-1 bg-green-500 hover:bg-green-600"
                            >
                                Approve with {levelApprovalModal.selectedLevel}
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};