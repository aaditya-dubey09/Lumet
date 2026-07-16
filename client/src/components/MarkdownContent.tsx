import React from 'react';
import Markdown from 'react-native-markdown-display';

const markdownStyles = {
    body: {
        color: '#0f172a',
        fontSize: 16,
        lineHeight: 24,
    },
    heading1: {
        color: '#081126',
        fontSize: 30,
        lineHeight: 36,
        fontWeight: '700' as const,
    },
    heading2: {
        color: '#081126',
        fontSize: 24,
        lineHeight: 30,
        fontWeight: '700' as const,
    },
    heading3: {
        color: '#081126',
        fontSize: 20,
        lineHeight: 26,
        fontWeight: '600' as const,
    },
    paragraph: {
        marginTop: 8,
        marginBottom: 8,
    },
    bullet_list: {
        marginVertical: 8,
    },
    ordered_list: {
        marginVertical: 8,
    },
    blockquote: {
        backgroundColor: '#f1f5f9',
        borderLeftColor: '#38bdf8',
        borderLeftWidth: 4,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    code_inline: {
        backgroundColor: '#0f172a',
        color: '#e2e8f0',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
        fontFamily: 'monospace',
        fontSize: 13,
    },
    fence: {
        backgroundColor: '#0b1120',
        borderRadius: 16,
        padding: 14,
        marginVertical: 14,
    },
    code_block: {
        backgroundColor: '#0b1120',
        borderRadius: 16,
        padding: 14,
        marginVertical: 14,
    },
    code: {
        fontFamily: 'monospace',
        color: '#e2e8f0',
    },
};

type MarkdownContentProps = {
    children: string;
};

const MarkdownContent = ({ children }: MarkdownContentProps) => {
    return <Markdown style={markdownStyles}>{children}</Markdown>;
};

export default MarkdownContent;