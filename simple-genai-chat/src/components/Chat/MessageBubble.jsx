
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import styles from './MessageBubble.module.css';

export default function MessageBubble({ role, content }) {
    const isUser = role === 'user';

    return (
        <div className={`${styles.container} ${isUser ? styles.userContainer : styles.aiContainer}`}>
            <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.aiBubble}`}>
                {role === 'assistant' && <div className={styles.avatar}>AI</div>}
                <div className={styles.content}>
                    {isUser ? (
                        <p className={styles.paramText}>{content}</p>
                    ) : (
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                code({ node, inline, className, children, ...props }) {
                                    const match = /language-(\w+)/.exec(className || '');
                                    return !inline && match ? (
                                        <SyntaxHighlighter
                                            style={vscDarkPlus}
                                            language={match[1]}
                                            PreTag="div"
                                            {...props}
                                        >
                                            {String(children).replace(/\n$/, '')}
                                        </SyntaxHighlighter>
                                    ) : (
                                        <code className={className} {...props}>
                                            {children}
                                        </code>
                                    );
                                }
                            }}
                        >
                            {content}
                        </ReactMarkdown>
                    )}
                </div>
            </div>
        </div>
    );
}
