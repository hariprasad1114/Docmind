import { Link, Outlet } from 'react-router-dom';
import { UserButton } from '@insforge/react';
import { FileText, Clock, MessageSquare, Settings, UploadCloud } from 'lucide-react';
import './Layout.css';

export default function Layout() {
    return (
        <div className="layout-container">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="logo-icon">
                        <FileText size={24} color="#fff" />
                    </div>
                    <div>
                        <h2>DocuMind AI</h2>
                        <span>Document Intelligence</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <Link to="/dashboard" className="nav-item active">
                        <FileText size={20} />
                        My Documents
                    </Link>
                    <Link to="#" className="nav-item">
                        <Clock size={20} />
                        Recent
                    </Link>
                    <Link to="#" className="nav-item">
                        <MessageSquare size={20} />
                        AI Chats
                    </Link>
                    <Link to="#" className="nav-item">
                        <Settings size={20} />
                        Settings
                    </Link>
                </nav>

                <div className="sidebar-footer">
                    <div className="storage-widget">
                        <div className="storage-header">
                            <span>STORAGE</span>
                        </div>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: '60%' }}></div>
                        </div>
                        <span className="storage-text">1.2 GB of 2 GB used</span>
                        <button className="upgrade-btn">Upgrade Plan</button>
                    </div>
                </div>
            </aside>

            <main className="main-content">
                <header className="top-header">
                    <div className="search-bar">
                        <input type="text" placeholder="Search by name, content or AI summary..." />
                    </div>
                    <div className="header-actions">
                        <Link to="/upload" className="btn-primary">
                            <UploadCloud size={18} />
                            Upload New Document
                        </Link>
                        <div className="user-profile">
                            <UserButton />
                        </div>
                    </div>
                </header>

                <div className="page-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
