import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { API_BASE_URL } from '../../services/api';
import './TerminalPanel.css';

interface TerminalPanelProps {
    onClose: () => void;
}

type Status = 'connecting' | 'connected' | 'disconnected' | 'error';

/** ws(s)://host/ws/terminal derived from the REST API base URL. */
function terminalSocketUrl(): string {
    const api = new URL(API_BASE_URL, window.location.origin);
    const protocol = api.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${api.host}/ws/terminal`;
}

const TerminalPanel: React.FC<TerminalPanelProps> = ({ onClose }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [status, setStatus] = useState<Status>('connecting');
    const [statusText, setStatusText] = useState('Connecting…');
    const [reconnectKey, setReconnectKey] = useState(0);

    const reconnect = useCallback(() => setReconnectKey((k) => k + 1), []);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const projectId = localStorage.getItem('currentProjectId');
        const token = localStorage.getItem('token');

        const term = new Terminal({
            cursorBlink: true,
            fontSize: 13,
            fontFamily: 'Consolas, "Cascadia Mono", Menlo, monospace',
            theme: {
                background: '#0f1012',
                foreground: '#d4d4d4',
                cursor: '#d4d4d4',
            },
        });
        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);
        term.open(container);
        fitAddon.fit();

        if (!projectId || !token) {
            setStatus('error');
            setStatusText(!token ? 'Login required for the terminal.' : 'No project is open.');
            term.writeln('\x1b[31mTerminal unavailable: ' +
                (!token ? 'please log in first.' : 'open a project first.') + '\x1b[0m');
            return () => term.dispose();
        }

        setStatus('connecting');
        setStatusText('Connecting…');

        let ws: WebSocket | null = null;
        let disposed = false;
        let dataDisposable: { dispose: () => void } | null = null;
        let resizeObserver: ResizeObserver | null = null;

        // Small delay so React StrictMode's dev double-mount does not race
        // two sessions for the same project; cleanup cancels the timer.
        const connectTimer = setTimeout(() => {
        const socket = new WebSocket(terminalSocketUrl());
        ws = socket;

        const sendResize = () => {
            if (socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ type: 'resize', cols: term.cols, rows: term.rows }));
            }
        };

        socket.onopen = () => {
            // Authenticate in the first message so the token stays out of URLs.
            socket.send(JSON.stringify({
                type: 'auth',
                token,
                projectId,
                cols: term.cols,
                rows: term.rows,
            }));
        };

        socket.onmessage = (event) => {
            let msg: { type?: string; data?: string; message?: string; exitCode?: number };
            try {
                msg = JSON.parse(event.data as string);
            } catch {
                return;
            }
            if (msg.type === 'output' && typeof msg.data === 'string') {
                term.write(msg.data);
            } else if (msg.type === 'ready') {
                setStatus('connected');
                setStatusText(msg.message || 'Connected');
                term.focus();
            } else if (msg.type === 'error') {
                setStatus('error');
                setStatusText(msg.message || 'Terminal error');
                term.writeln(`\r\n\x1b[31m${msg.message || 'Terminal error'}\x1b[0m`);
            } else if (msg.type === 'exit') {
                setStatus('disconnected');
                setStatusText(`Shell exited (code ${msg.exitCode ?? 0}). Changes synced back.`);
                term.writeln('\r\n\x1b[33m[process exited — changes synced back to the project]\x1b[0m');
            }
        };

        socket.onclose = () => {
            if (disposed) return;
            setStatus((prev) => (prev === 'error' ? prev : 'disconnected'));
            setStatusText((prev) =>
                prev.startsWith('Shell exited') ? prev : 'Disconnected. Changes sync back on close.');
        };

        socket.onerror = () => {
            if (disposed) return;
            setStatus('error');
            setStatusText('Could not connect. Is the backend running with the terminal enabled?');
        };

        dataDisposable = term.onData((data) => {
            if (socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ type: 'input', data }));
            }
        });

        resizeObserver = new ResizeObserver(() => {
            fitAddon.fit();
            sendResize();
        });
        resizeObserver.observe(container);
        }, 300);

        return () => {
            disposed = true;
            clearTimeout(connectTimer);
            resizeObserver?.disconnect();
            dataDisposable?.dispose();
            ws?.close();
            term.dispose();
        };
    }, [reconnectKey]);

    return (
        <div className="terminal-panel">
            <div className="terminal-panel-header">
                <span className={`terminal-status-dot terminal-status-${status}`} />
                <span className="terminal-panel-title">Terminal</span>
                <span className="terminal-panel-status">{statusText}</span>
                <span className="terminal-panel-actions">
                    {status !== 'connected' && status !== 'connecting' && (
                        <button type="button" className="terminal-panel-btn" onClick={reconnect}>
                            Reconnect
                        </button>
                    )}
                    <button type="button" className="terminal-panel-btn" onClick={onClose} aria-label="Close terminal">
                        ✕
                    </button>
                </span>
            </div>
            <div className="terminal-panel-body" ref={containerRef} />
        </div>
    );
};

export default TerminalPanel;
