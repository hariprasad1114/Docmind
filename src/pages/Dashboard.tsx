import { useEffect, useState } from 'react';
import { insforge } from '../lib/insforge';
import { useUser } from '@insforge/react';
import { Link } from 'react-router-dom';
import { MoreVertical, Plus } from 'lucide-react';
import { format } from 'date-fns';
import './Dashboard.css';

export default function Dashboard() {
    const { user } = useUser();
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchDocs() {
            if (!user) return;
            const { data } = await insforge.database
                .from('documents')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (data) setDocuments(data);
            setLoading(false);
        }
        fetchDocs();
    }, [user]);

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>My Documents</h1>
                <p>Manage and analyze your AI-processed documents.</p>

                <div className="dashboard-tabs">
                    <button className="tab active">All Documents</button>
                    <button className="tab">Invoices</button>
                    <button className="tab">Resumes</button>
                    <button className="tab">Contracts</button>
                    <button className="tab">Others</button>
                </div>
            </div>

            {loading ? (
                <div className="loading">Loading your documents...</div>
            ) : (
                <div className="document-grid">
                    {documents.map((doc) => (
                        <div key={doc.id} className="document-card">
                            <div className="doc-preview">
                                <div className="doc-badge">{doc.classification?.toUpperCase() || 'DOCUMENT'}</div>
                                {/* SVG minimal preview representation */}
                                <svg width="100%" height="150" viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <rect width="200" height="150" fill="#f1f5f9" />
                                    <rect x="50" y="20" width="100" height="110" rx="2" fill="white" stroke="#e2e8f0" />
                                    <rect x="60" y="40" width="80" height="4" rx="2" fill="#e2e8f0" />
                                    <rect x="60" y="50" width="60" height="4" rx="2" fill="#e2e8f0" />
                                    <rect x="60" y="60" width="70" height="4" rx="2" fill="#e2e8f0" />
                                </svg>
                            </div>
                            <div className="doc-info">
                                <div className="doc-title-row">
                                    <h3 className="doc-title">{doc.filename}</h3>
                                    <button className="icon-btn"><MoreVertical size={16} /></button>
                                </div>
                                <p className="doc-excerpt">
                                    "{doc.summary ? doc.summary.substring(0, 80) + '...' : 'Processing contents...'}"
                                </p>
                                <div className="doc-meta">
                                    <span className="doc-date">{format(new Date(doc.created_at), 'MMM d, yyyy')}</span>
                                    <Link to={`/document/${doc.id}`} className="doc-action">Open AI Chat</Link>
                                </div>
                            </div>
                        </div>
                    ))}

                    <Link to="/upload" className="upload-more-card">
                        <div className="upload-circle">
                            <Plus size={24} color="#64748b" />
                        </div>
                        <span>Upload More</span>
                        <small>PDF, DOCX, JPG (Max 50MB)</small>
                    </Link>
                </div>
            )}
        </div>
    );
}
