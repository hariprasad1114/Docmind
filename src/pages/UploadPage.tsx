import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { useUser } from '@insforge/react';
import { FileUp, Image as ImageIcon, Shield, Search, Zap, FileText } from 'lucide-react';
import './UploadPage.css';

export default function UploadPage() {
    const { user } = useUser();
    const navigate = useNavigate();
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState({ state: '', percent: 0 });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file || !user) return;
        setUploading(true);
        setProgress({ state: 'Uploading to private storage...', percent: 20 });

        try {
            // 1. Upload to storage
            const { data: uploadData, error: uploadError } = await insforge.storage
                .from('documents')
                .uploadAuto(file);

            if (uploadError || !uploadData) throw new Error(uploadError?.message || 'Upload failed');

            setProgress({ state: 'Processing AI insights & extraction...', percent: 60 });

            // 2. We use AI model to analyze the document content.
            // Wait, we need the file locally to upload into messages, OR pass text if PDF parser is enabled?
            // Since it's a file, we can use `fileParser` directly!

            const fileDataStream = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => {
                    let result = reader.result as string;
                    // Ensure proper data URL format
                    if (!result.startsWith('data:')) {
                        result = `data:${file.type};base64,${result.split(',')[1] || result}`;
                    }
                    resolve(result);
                };
                reader.onerror = (error) => reject(error);
            });

            const completion = await insforge.ai.chat.completions.create({
                model: 'openai/gpt-4o-mini', // Using a confirmed available model
                messages: [
                    {
                        role: 'user',
                        content: [
                            {
                                type: 'text',
                                text: 'Analyze this document. 1. What is the document type/classification? (e.g., Invoice, Resume, Contract, Report, Marksheet). 2. Provide a 2-3 sentence summary. 3. Extract the full text. Return your response in JSON format exactly like: {"type": "Invoice", "summary": "...", "text": "..."}'
                            },
                            {
                                type: 'file',
                                file: {
                                    filename: file.name,
                                    file_data: fileDataStream
                                }
                            }
                        ]
                    }
                ],
                fileParser: { enabled: true }
            }).catch(e => {
                console.error('AI Completion Error:', e);
                throw new Error(`AI processing failed: ${e.message}`);
            });

            const responseText = completion.choices[0].message.content;
            console.log('AI Response:', responseText);

            // Parse JSON from response
            let aiResult;
            try {
                const jsonMatch = responseText.match(/\{[\s\S]*\}/);
                aiResult = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
            } catch (e) {
                console.error('JSON Parse Error:', e);
                aiResult = { type: 'Unknown', summary: 'Could not generate summary.', text: responseText || 'Extraction failed.' };
            }

            setProgress({ state: 'Finalizing document structure...', percent: 90 });

            // 3. Save to database
            const { data: docData, error: dbError } = await insforge.database
                .from('documents')
                .insert([{
                    user_id: user.id,
                    filename: file.name,
                    size: file.size,
                    mime_type: file.type,
                    file_url: uploadData.url,
                    file_key: uploadData.key,
                    classification: aiResult.type || 'Unknown',
                    summary: aiResult.summary || 'No summary available.',
                    extracted_text: aiResult.text || responseText || '',
                    status: 'completed'
                }])
                .select()
                .single();

            if (dbError) {
                console.error('Database Insert Error:', dbError);
                throw new Error(`Database save failed: ${dbError.message}`);
            }

            // 4. Generate embeddings for the document text for semantic search
            if (aiResult.text && aiResult.text.length > 5) {
                setProgress({ state: 'Generating Embeddings...', percent: 95 });
                try {
                    const { data: embedData } = await insforge.ai.embeddings.create({
                        model: 'openai/text-embedding-3-small',
                        input: aiResult.text.slice(0, 4000)
                    });

                    if (embedData && embedData[0]?.embedding) {
                        await insforge.database.from('document_chunks').insert([{
                            document_id: docData.id,
                            content: aiResult.text.slice(0, 4000),
                            embedding: embedData[0].embedding
                        }]);
                    }
                } catch (embedErr) {
                    console.error('Embedding Generation Error (Non-fatal):', embedErr);
                }
            }

            console.log('Upload complete, navigating to detail page');
            navigate(`/document/${docData.id}`);

        } catch (error: any) {
            console.error('CRITICAL UPLOAD ERROR:', error);
            alert(`Failed: ${error.message || 'Unknown error'}`);
            setUploading(false);
        }
    };

    return (
        <div className="upload-container">
            <div className="upload-header">
                <h1>Smart Upload & Processing Center</h1>
                <p>Upload your documents to unlock the power of AI. Our platform extracts intelligence, classifies content, and prepares your data for instant chat interaction.</p>
            </div>

            <div className="upload-dropzone">
                <div className="doc-icons">
                    <div className="icon document-icon"><FileText size={28} color="#dc2626" /> PDF</div>
                    <div className="icon image-icon"><ImageIcon size={28} color="#2563eb" /> IMAGES</div>
                </div>

                <h2>Drag and drop your documents here</h2>
                <p>Supports PDF, JPG, and PNG files (Max 50MB each)</p>

                <div className="upload-actions">
                    <label className="btn-upload btn-blue">
                        <input type="file" onChange={handleFileChange} style={{ display: 'none' }} accept=".pdf,.jpg,.png" />
                        Browse Files
                    </label>
                    <button className="btn-upload btn-light">Import URL</button>
                </div>
            </div>

            {file && (
                <div className="processing-queue">
                    <div className="queue-header">
                        <h3>Processing Queue <span className="queue-badge">1 ACTIVE</span></h3>
                    </div>

                    <div className="queue-item">
                        <div className="item-icon">
                            <FileUp size={24} color="#dc2626" />
                        </div>
                        <div className="item-details">
                            <div className="item-title-row">
                                <span className="item-name">{file.name}</span>
                                <span className="item-status">{uploading ? 'Processing' : 'Pending'}</span>
                            </div>
                            <div className="item-subtitle">
                                {uploading ? progress.state : `${(file.size / 1024 / 1024).toFixed(2)} MB`}
                            </div>

                            {uploading ? (
                                <div className="item-progress">
                                    <div className="progress-bar-inner" style={{ width: `${progress.percent}%` }}></div>
                                </div>
                            ) : (
                                <button className="btn-start" onClick={handleUpload}>Start Upload</button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div className="upload-features">
                <div className="u-feature">
                    <Shield size={24} color="#1a73e8" />
                    <div className="uf-text">
                        <h4>Secure Processing</h4>
                        <p>Enterprise-grade encryption for all documents at rest and in transit.</p>
                    </div>
                </div>
                <div className="u-feature">
                    <Search size={24} color="#1a73e8" />
                    <div className="uf-text">
                        <h4>Knowledge Hub</h4>
                        <p>Cross-document analysis enabled automatically after processing.</p>
                    </div>
                </div>
                <div className="u-feature">
                    <Zap size={24} color="#1a73e8" />
                    <div className="uf-text">
                        <h4>Instant Insights</h4>
                        <p>Start chatting the moment text extraction is finalized.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
