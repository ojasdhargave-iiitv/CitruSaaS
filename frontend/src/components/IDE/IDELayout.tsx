import { API_BASE_URL } from '../../services/api';

import React, { useCallback, useRef, useState } from 'react';
import FileExplorer from './FileExplorer';
import TopBar from './TopBar';
import CodeEditor from './CodeEditor';
import TerminalPanel from './TerminalPanel';
import { useToast } from '../../contexts/ToastContext';
import './IDELayout.css';

export interface ActiveFile {
    name: string;
    path: string;
    content: string;
}

const IDELayout: React.FC = () => {
    const [activeFile, setActiveFile] = useState<ActiveFile | null>(null);
    const [terminalOpen, setTerminalOpen] = useState(false);
    const [terminalHeight, setTerminalHeight] = useState(240);
    const dragState = useRef<{ startY: number; startHeight: number } | null>(null);
    const { showToast } = useToast();

    const handleTerminalResizeStart = useCallback((event: React.MouseEvent) => {
        dragState.current = { startY: event.clientY, startHeight: terminalHeight };
        const onMove = (moveEvent: MouseEvent) => {
            if (!dragState.current) return;
            const next = dragState.current.startHeight + (dragState.current.startY - moveEvent.clientY);
            setTerminalHeight(Math.min(600, Math.max(120, next)));
        };
        const onUp = () => {
            dragState.current = null;
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
    }, [terminalHeight]);

    const handleFileSelect = async (filePath: string) => {
        const projectId = localStorage.getItem('currentProjectId');
        try {
            const response = await fetch(`${API_BASE_URL}/files/content?filePath=${encodeURIComponent(filePath)}&projectId=${projectId}`);
            const data = await response.json();
            if (response.ok) {
                setActiveFile({
                    name: filePath.split('/').pop() || '',
                    path: filePath,
                    content: data.content
                });
            } else {
                console.error("Failed to load file:", data.error);
            }
        } catch (error) {
            console.error("Error fetching file:", error);
        }
    };

    const handleSave = async (content: string) => {
        if (!activeFile) return;
        const projectId = localStorage.getItem('currentProjectId');
        try {
            const response = await fetch(`${API_BASE_URL}/files/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filePath: activeFile.path, content, projectId })
            });
            if (response.ok) {
                console.log("File saved!");
                showToast("File saved successfully!", "success");
                setActiveFile({ ...activeFile, content });
            } else {
                console.error("Failed to save file");
                showToast("Failed to save file.", "error");
            }
        } catch (error) {
            console.error("Error saving file:", error);
        }
    };

    return (
        <div className="ide-layout">
            <FileExplorer onFileSelect={handleFileSelect} />
            <div className="ide-content-area">
                <TopBar
                    terminalOpen={terminalOpen}
                    onToggleTerminal={() => setTerminalOpen((open) => !open)}
                />
                <CodeEditor
                    activeFile={activeFile}
                    onSave={handleSave}
                />
                {terminalOpen && (
                    <>
                        <div
                            className="terminal-resize-handle"
                            onMouseDown={handleTerminalResizeStart}
                            role="separator"
                            aria-orientation="horizontal"
                            aria-label="Resize terminal"
                        />
                        <div style={{ height: terminalHeight, flexShrink: 0 }}>
                            <TerminalPanel onClose={() => setTerminalOpen(false)} />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default IDELayout;
