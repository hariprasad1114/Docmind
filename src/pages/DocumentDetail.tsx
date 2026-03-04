import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { insforge } from '../lib/insforge';
import { useUser } from '@insforge/react';
import { Send, ZoomIn, ZoomOut, Maximize, Download, Trash } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import './DocumentDetail.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export default function DocumentDetail() {
    const { id } = useParams<{ id: string }>();
    const { user } = useUser();
    const [doc, setDoc] = useState<any>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState('');
    const [pageNumber] = useState(1);
    const [blobUrl, setBlobUrl] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        async function loadDoc() {
            if (!id || !user) return;
            const { data } = await insforge.database
                .from('documents')
                .select('*')
                .eq('id', id)
                .eq('user_id', user.id)
                .single();

            setDoc(data);

            const { data: chatData } = await insforge.database
                .from('chat_messages')
                .select('*')
                .eq('document_id', id)
                .order('created_at', { ascending: true });

            if (chatData) {
                setMessages(chatData);
            }
        }
        loadDoc();
    }, [id, user]);

    useEffect(() => {
        let currentBlobUrl: string | null = null;
        async function fetchBlob() {
            if (doc?.file_key) {
                const { data: blob, error } = await insforge.storage
                    .from('documents')
                    .download(doc.file_key);

                if (blob && !error) {
                    const url = URL.createObjectURL(blob as Blob);
                    currentBlobUrl = url;
                    setBlobUrl(url);
                } else if (error) {
                    console.error('Blob download error:', error);
                }
            }
        }
        fetchBlob();

        return () => {
            if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
        };
    }, [doc]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || !doc) return;
        const userMsg = { role: 'user', content: input };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');

        // Save to DB
        await insforge.database.from('chat_messages').insert([{
            document_id: doc.id,
            user_id: user?.id,
            role: 'user',
            content: userMsg.content
        }]);

        try {
            // 1. Semantic search if needed or just pass full text
            // We stored extracted_text in doc.
            let contextFragment = doc.extracted_text || '';
            if (contextFragment.length > 3000) {
                // Quick trick: if too large, just pass the first 3000 chars OR use embedding search.
                contextFragment = contextFragment.slice(0, 3000);
            }

            const aiMessages = [
                { role: 'system', content: `You are an AI assistant helping with a document called '${doc.filename}'. \nHere is the document text: \n\n${contextFragment}` },
                ...messages.map(m => ({ role: m.role, content: m.content })),
                { role: 'user', content: userMsg.content }
            ];

            const completion = await insforge.ai.chat.completions.create({
                model: 'openai/gpt-4o-mini',
                messages: aiMessages
            });

            const responseText = completion.choices[0].message.content;

            const aiMsg = { role: 'assistant', content: responseText };
            setMessages((prev) => [...prev, aiMsg]);

            // Save to DB
            await insforge.database.from('chat_messages').insert([{
                document_id: doc.id,
                user_id: user?.id,
                role: 'assistant',
                content: aiMsg.content
            }]);
        } catch (e) {
            console.error(e);
            setMessages((prev) => [...prev, { role: 'assistant', content: "Sorry, I couldn't generate a response." }]);
        }
    };

    if (!doc) return <div className="loading">Loading document...</div>;

    return (
        <div className="doc-detail-container">
            <div className="doc-left">
                <div className="doc-viewer-header">
                    <div className="doc-meta-info">
                        <span className="doc-filename">{doc.filename}</span>
                    </div>
                    <div className="doc-tools">
                        <button><ZoomOut size={16} /></button>
                        <button><ZoomIn size={16} /></button>
                        <button><Maximize size={16} /></button>
                    </div>
                </div>
                <div className="doc-viewer">
                    {doc.mime_type === 'application/pdf' ? (
                        <Document
                            file={blobUrl}
                            onLoadError={(error) => console.error('PDF Load Error:', error)}
                            loading={<div className="loading-pdf">Decrypting and loading PDF...</div>}
                        >
                            <Page pageNumber={pageNumber} width={500} />
                        </Document>
                    ) : (
                        <img src={blobUrl || doc.file_url} alt="Document preview" style={{ maxWidth: '100%' }} />
                    )}
                </div>
            </div>

            <div className="doc-right">
                <div className="doc-panel-header">
                    <div className="title-area">
                        <h2>{doc.filename}</h2>
                        <span className="doc-badge">{doc.classification?.toUpperCase()}</span>
                    </div>
                    <div className="action-area">
                        <button className="btn-light"><Download size={16} /> Original</button>
                        <button className="btn-danger"><Trash size={16} /> Delete</button>
                    </div>
                </div>

                <div className="panel-tabs">
                    <button className="tab active">Insights</button>
                    <button className="tab">Chat AI</button>
                </div>

                <div className="chat-container">
                    {messages.length === 0 && (
                        <div className="chat-welcome">
                            <h3>Hello! I've analyzed <strong>{doc.filename}</strong>.</h3>
                            <p>{doc.summary}</p>
                            <div className="prompt-suggestions">
                                <button onClick={() => setInput('What are the key takeaways?')}>"Summarize the key takeaways"</button>
                                <button onClick={() => setInput('What is the total amount mentioned?')}>"What is the total amount?"</button>
                            </div>
                        </div>
                    )}

                    <div className="chat-messages">
                        {messages.map((m, i) => (
                            <div key={i} className={`chat-message ${m.role}`}>
                                <div className="message-content">
                                    {m.content}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="chat-input-area">
                        <input
                            type="text"
                            placeholder="Ask a question about this document..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <button className="send-btn" onClick={handleSend}><Send size={18} /></button>
                    </div>
                </div>
            </div>
        </div>
    );
}
