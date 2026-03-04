import { SignInButton, SignUpButton } from '@insforge/react';
import { FileText, Settings, Search, CheckCircle } from 'lucide-react';
import './AuthPage.css';

export default function AuthPage() {
    return (
        <div className="auth-container">
            <div className="auth-left">
                <div className="auth-brand">
                    <div className="brand-logo"><FileText size={24} color="#fff" /></div>
                    <h1>DocuMind AI</h1>
                </div>

                <div className="auth-hero">
                    <h2>
                        Chat with your<br />documents<br />
                        <span className="text-highlight">intelligently</span>
                    </h2>
                    <p className="hero-subtitle">
                        DocuMind AI provides production-ready document intelligence for uploading, classifying, and interacting with your data.
                    </p>

                    <div className="feature-list">
                        <div className="feature-item">
                            <div className="feat-icon"><Settings size={20} color="#1E65FF" /></div>
                            <div className="feat-text">
                                <h3>Advanced OCR</h3>
                                <p>Extract text from any document with high precision and layout preservation.</p>
                            </div>
                        </div>
                        <div className="feature-item">
                            <div className="feat-icon"><CheckCircle size={20} color="#1E65FF" /></div>
                            <div className="feat-text">
                                <h3>AI Classification</h3>
                                <p>Automatically categorize and organize your files based on content and context.</p>
                            </div>
                        </div>
                        <div className="feature-item">
                            <div className="feat-icon"><Search size={20} color="#1E65FF" /></div>
                            <div className="feat-text">
                                <h3>Semantic Search</h3>
                                <p>Find exactly what you need with natural language queries across all your documents.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="auth-quote">
                    "The missing layer of intelligence for enterprise document management."
                </div>
            </div>

            <div className="auth-right">
                <div className="auth-card">
                    <div className="auth-card-header">
                        <h2>Welcome Back</h2>
                        <p>Sign in to your account to continue</p>
                    </div>

                    <div className="auth-actions">
                        <SignInButton>
                            <button className="btn-login-main">Sign In</button>
                        </SignInButton>

                        <div className="auth-divider">OR</div>

                        <SignUpButton>
                            <button className="btn-signup-main">Create an account</button>
                        </SignUpButton>
                    </div>

                    <div className="auth-links">
                        <a href="#">Privacy Policy</a>
                        <a href="#">Terms of Service</a>
                        <a href="#">Help Center</a>
                    </div>
                </div>
            </div>
        </div>
    );
}
