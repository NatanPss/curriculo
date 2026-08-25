import React, { useState, useRef, useEffect } from 'react';
import typingSound from './sound/digitar.mp3';

function formatTextWithLinks(text: string) {
    const urlOrEmailRegex = /(https?:\/\/[^\s]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
    const parts = text.split(urlOrEmailRegex);

    return parts.map((part, index) => {
        if (part.startsWith('http://') || part.startsWith('https://')) {
            return (
                <a
                    key={index}
                    href={part}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#58a6ff', textDecoration: 'underline' }}
                >
                    {part}
                </a>
            );
        } else if (part.includes('@') && !part.includes(' ')) {
            return (
                <a
                    key={index}
                    href={`mailto:${part}`}
                    style={{ color: '#58a6ff', textDecoration: 'underline' }}
                >
                    {part}
                </a>
            );
        }
        return part;
    });
}

function Typewriter({ text, speed = 20, onComplete, onTyping }: { text: string; speed?: number; onComplete?: () => void; onTyping?: () => void }) {
    const [displayedText, setDisplayedText] = useState('');

    useEffect(() => {
        let index = 0;
        setDisplayedText('');

        const interval = setInterval(() => {
            if (index < text.length) {
                setDisplayedText(text.slice(0, index + 1));
                index++;
                onTyping?.();
            } else {
                clearInterval(interval);
                onComplete?.();
            }
        }, speed);

        return () => clearInterval(interval);
    }, [text, speed]);

    return <span>{formatTextWithLinks(displayedText)}</span>;
}

interface LogItem {
    id: string;
    text: string;
    isCommand: boolean; 
}

const typingAudio = typeof Audio !== 'undefined' ? new Audio(typingSound) : null;
if (typingAudio) {
    typingAudio.loop = true;
}

function playTypingSound() {
    if (!typingAudio) return;
    typingAudio.currentTime = 0;
    typingAudio.play().catch(() => {});
}

function stopTypingSound() {
    if (!typingAudio) return;
    typingAudio.pause();
    typingAudio.currentTime = 0;
}

export default function App() {
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(true);
    const [logs, setLogs] = useState<LogItem[]>([
        {
            id: 'init-1',
            text: 'Olá, seja bem vindo ao meu curriculo! \nVamos começar? digite "oi"',
            isCommand: false,
        },
    ]);

    const bottomRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const unlock = () => {
            if (typingAudio) {
                typingAudio.play().then(() => {
                    if (!isTyping) {
                        typingAudio.pause();
                        typingAudio.currentTime = 0;
                    }
                }).catch(() => {});
            }
            window.removeEventListener('click', unlock);
            window.removeEventListener('keydown', unlock);
        };
        window.addEventListener('click', unlock, { once: true });
        window.addEventListener('keydown', unlock, { once: true });

        return () => {
            window.removeEventListener('click', unlock);
            window.removeEventListener('keydown', unlock);
            stopTypingSound();
        };
    }, []);

    useEffect(() => {
        if (isTyping) {
            playTypingSound();
        } else {
            stopTypingSound();
        }
    }, [isTyping]);

    const scrollToBottom = () => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [logs]);

    useEffect(() => {
        if (!isTyping) {
            inputRef.current?.focus();
            scrollToBottom();
        }
    }, [isTyping]);

    function handleCommand(e: React.FormEvent) {
        e.preventDefault();
        const raw = input.trim();
        if (!raw || isTyping) return;

        const cmd = raw.toLowerCase();
        playTypingSound();

        const newLogs: LogItem[] = [
            ...logs,
            { id: String(Date.now()), text: `$ ${raw}`, isCommand: true }
        ];

        let responseText = '';

        switch (cmd) {
            case 'limpar':
            case 'cls':
            case 'clear':
                stopTypingSound();
                setLogs([]);
                setInput('');
                setIsTyping(false);
                return;
            case 'ajuda':
            case 'help':
            case 'h':
                responseText = 'Comandos disponíveis: sobre(s), contato(c), data(d), limpar(cls), ajuda(h), oi';
                break;
            case 'olá':
            case 'oi':
            case 'eae':
                responseText = 'Olá! Me chamo Natan Pereira Santos! Seja bem-vindo ao meu console! Digite "sobre(s)" para ver quem sou, "ajuda(h)" para otras opciones.';
                break;
            case 'sobre':
            case 's':
                responseText = '\nEstudante da UTFPR no 7º período de Ciência da Computação. Amo entender a lógica por trás da programação.'+
                '\nSei programar em C#, Python, JavaScript, TypeScript, HTML5, CSS3, Dart, Flutter, to aprendendo react e melhorando e Typescript.'+
                '\nPorém saber programar em uma linguagem é só sobre codar, eu prefiro focar no conhecimento da lógica de programação e na criação de soluções para problemas reais.'+
                '\nO importante é entender o problema e propor uma solução eficiente. '+'\nTirei nota 100 nas máterias de Programação orientada a objetos, Desenvolvimento De Aplicativos Para Dispositivos Móveis, Desenvolvimento De Sistemas Corporativos.'+
                '\nMeu inglês não é dos melhores, porém entendo e consigo ler as documentações e entendo na leitura o que está escrito.'+
                '\nO QUE VOU AGREGAR NA EMPRESA?'+ 
                '\nEu sou muito dedicado, aprendo rapido, sou criativo e gosto de aprender coisas novas além de as testar. '+
                '\nSe quiser entrar em contato digite "contato" ou "c"';
                break;
            case 'contato':
            case 'c':
                responseText = `Email: natans@alunos.utfpr.edu.br\nGitHub: https://github.com/NatanPss \nLinkedIn: https://www.linkedin.com/in/natan-pereira-santos-921573402/`;
                break;
            case 'data':
            case 'd':
                responseText = `${new Date().toLocaleString('pt-BR')}`;
                break;
            default:
                responseText = `Comando não reconhecido: "${raw}". Digite "ajuda" para ver as opções.`;
                break;
        }

        newLogs.push({
            id: String(Date.now() + 1),
            text: responseText,
            isCommand: false
        });

        setIsTyping(true);
        setLogs(newLogs);
        setInput('');
    }

    return (
        <div 
            onClick={() => inputRef.current?.focus()}
            style={{ 
                background: '#000', 
                color: '#0f0', 
                fontFamily: 'monospace', 
                padding: '20px', 
                width: '100vw',
                height: '100vh', 
                overflowY: 'auto',
                cursor: 'text',
                textAlign: 'left',
                boxSizing: 'border-box'
            }}
        >
            {logs.map((log, index) => (
                <div key={log.id} style={{ marginBottom: '6px', whiteSpace: 'pre-wrap' }}>
                    {log.isCommand ? (
                        <span>{formatTextWithLinks(log.text)}</span>
                    ) : index === logs.length - 1 && isTyping ? (
                        <Typewriter 
                            text={log.text} 
                            speed={18} 
                            onTyping={scrollToBottom}
                            onComplete={() => setIsTyping(false)} 
                        />
                    ) : (
                        <span>{formatTextWithLinks(log.text)}</span>
                    )}
                </div>
            ))}

            {!isTyping && (
                <form onSubmit={handleCommand} style={{ display: 'flex', marginTop: '10px' }}>
                    <span style={{ marginRight: '8px', color: '#0f0', fontWeight: 'bold' }}>$</span>
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        style={{ 
                            background: 'transparent', 
                            border: 'none', 
                            color: '#0f0', 
                            outline: 'none', 
                            fontFamily: 'monospace', 
                            fontSize: '15px',
                            flex: 1 
                        }}
                        autoFocus
                        spellCheck={false}
                        autoComplete="off"
                    />
                </form>
            )}
            <div ref={bottomRef} />
        </div>
    );
}
