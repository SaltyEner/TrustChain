'use client';

import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { FileUpload } from './FileUpload';
import { ShieldCheck, ShieldAlert, PenTool, Hash, Loader2, CheckCircle2, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

// ABI Minimal for interaction
const CONTRACT_ABI = [
    "function certifyFile(bytes32 fileHash) external",
    "function signFile(bytes32 fileHash) external",
    "function getDocumentDetails(bytes32 fileHash) external view returns (uint256, address, address[], bool)",
    "event FileCertified(bytes32 indexed fileHash, address indexed certifier, uint256 timestamp)", // Added for complete logging if needed
];

export default function TrustChain() {
    const [fileHash, setFileHash] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);
    const [status, setStatus] = useState<'idle' | 'checking' | 'certified' | 'not-certified'>('idle');
    const [docDetails, setDocDetails] = useState<any>(null);

    const [walletAddress, setWalletAddress] = useState<string | null>(null);
    const [isSigner, setIsSigner] = useState(false); // If wallet functionality is mocked or we check owner
    const [contractAddress, setContractAddress] = useState(''); // User must input this

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Connect Wallet
    const connectWallet = async () => {
        if (typeof window.ethereum !== 'undefined') {
            try {
                const provider = new ethers.BrowserProvider(window.ethereum);
                const signer = await provider.getSigner();
                const address = await signer.getAddress();
                setWalletAddress(address);
            } catch (err) {
                console.error(err);
                setMessage({ type: 'error', text: "Errore durante la connessione al wallet" });
            }
        } else {
            setMessage({ type: 'error', text: "MetaMask non trovato!" });
        }
    };

    // Check Hash on Blockchain
    const checkHash = async (hash: string) => {
        if (!contractAddress || !ethers.isAddress(contractAddress)) {
            setStatus('not-certified'); // Default to not certified view if no contract
            return;
        }

        setStatus('checking');
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, provider);
            const details = await contract.getDocumentDetails(hash);

            // details: [timestamp, certifier, signers[], exists]
            if (details[3] === true) {
                setStatus('certified');
                setDocDetails({
                    timestamp: new Date(Number(details[0]) * 1000).toLocaleString(),
                    certifier: details[1],
                    signers: details[2],
                });
            } else {
                setStatus('not-certified');
                setDocDetails(null);
            }
        } catch (err) {
            console.error(err);
            setStatus('not-certified'); // Assume not existing if error (often reverts if not found depending on implementation, but our bool exists handles it)
        }
    };

    const handleHashGenerated = (hash: string, name: string) => {
        setFileHash(hash);
        setFileName(name);
        setMessage(null);
        checkHash(hash);
    };

    const handleCertify = async () => {
        if (!fileHash || !contractAddress) return;
        setLoading(true);
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer);

            const tx = await contract.certifyFile(fileHash);
            await tx.wait();

            setMessage({ type: 'success', text: "File certificato con successo sulla Blockchain!" });
            checkHash(fileHash);
        } catch (err: any) {
            console.error(err);
            setMessage({ type: 'error', text: err.reason || "Errore durante la certificazione (Sei Admin?)" });
        } finally {
            setLoading(false);
        }
    };

    const handleSign = async () => {
        if (!fileHash || !contractAddress) return;
        setLoading(true);
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer);

            const tx = await contract.signFile(fileHash);
            await tx.wait();

            setMessage({ type: 'success', text: "Hai firmato il documento con successo!" });
            checkHash(fileHash);
        } catch (err: any) {
            console.error(err);
            setMessage({ type: 'error', text: err.reason || "Errore durante la firma" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/30">

            {/* Navbar */}
            <header className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-50">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5 text-black" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">TrustChain</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        {/* Contract Input for MVP */}
                        <input
                            type="text"
                            placeholder="Indirizzo Smart Contract (0x...)"
                            value={contractAddress}
                            onChange={(e) => setContractAddress(e.target.value)}
                            className="bg-secondary text-xs px-3 py-2 rounded-md border border-border w-64 focus:outline-none focus:border-primary transition-colors"
                        />

                        {!walletAddress ? (
                            <button
                                onClick={connectWallet}
                                className="bg-white text-black px-4 py-2 rounded-md text-sm font-semibold hover:bg-gray-200 transition-colors"
                            >
                                Connetti Wallet
                            </button>
                        ) : (
                            <div className="flex items-center space-x-2 bg-secondary/50 px-3 py-1.5 rounded-full border border-white/10">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-xs font-mono text-gray-400">
                                    {walletAddress.substring(0, 6)}...{walletAddress.substring(38)}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 container mx-auto px-6 py-12 flex flex-col items-center">

                {/* Hero Text */}
                <div className="text-center mb-12 space-y-4 max-w-2xl">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">
                        Certifica l'Immutabilità.
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Notarizza i tuoi documenti su Ethereum. Una prova d'esistenza sicura, per sempre.
                    </p>
                </div>

                {/* Upload Section */}
                <FileUpload onHashGenerated={handleHashGenerated} />

                {/* Hash Display & Actions */}
                {fileHash && (
                    <div className="w-full max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">

                        {/* Hash Card */}
                        <div className="bg-secondary/30 border border-white/10 rounded-2xl p-6 mb-8 backdrop-blur-sm">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-400 font-medium">Digital Fingerprint (SHA-256)</span>
                                <Copy className="w-4 h-4 text-gray-500 hover:text-white cursor-pointer transition-colors" />
                            </div>
                            <div className="font-mono text-primary text-break-all text-sm md:text-base break-all bg-black/50 p-4 rounded-lg border border-primary/20 shadow-[0_0_15px_-3px_rgba(34,197,94,0.1)]">
                                {fileHash}
                            </div>
                        </div>

                        {/* Status Section */}
                        {status === 'checking' && (
                            <div className="flex justify-center p-8">
                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            </div>
                        )}

                        {status === 'not-certified' && !loading && (
                            <div className="bg-yellow-900/10 border border-yellow-700/30 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex items-center space-x-4">
                                    <div className="p-3 bg-yellow-900/20 rounded-full text-yellow-500">
                                        <ShieldAlert className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-yellow-500">Non Certificato</h3>
                                        <p className="text-sm text-yellow-200/60 max-w-xs">
                                            Questo documento non è ancora presente sulla Blockchain.
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleCertify}
                                    disabled={!walletAddress || !contractAddress}
                                    className="w-full md:w-auto px-6 py-3 bg-primary text-black font-bold rounded-xl hover:bg-green-400 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-green-900/20"
                                >
                                    Certifica Ora (Admin)
                                </button>
                            </div>
                        )}

                        {status === 'certified' && !loading && docDetails && (
                            <div className="space-y-6">
                                {/* Certified Badge */}
                                <div className="bg-green-900/10 border border-green-700/30 p-6 rounded-2xl flex items-center space-x-4">
                                    <div className="p-3 bg-green-900/20 rounded-full text-green-500">
                                        <CheckCircle2 className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-green-500">Documento Certificato</h3>
                                        <div className="text-sm text-gray-400 mt-1 space-y-1">
                                            <p><span className="text-gray-500">Timestamp:</span> {docDetails.timestamp}</p>
                                            <p><span className="text-gray-500">Certifier:</span> <span className="font-mono text-xs">{docDetails.certifier}</span></p>
                                        </div>
                                    </div>
                                </div>

                                {/* Signing Section */}
                                <div className="bg-secondary/20 border border-white/5 p-6 rounded-2xl">
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center space-x-3">
                                            <PenTool className="w-5 h-5 text-gray-400" />
                                            <h4 className="font-semibold text-gray-200">Firme ({docDetails.signers.length})</h4>
                                        </div>
                                        <button
                                            onClick={handleSign}
                                            disabled={!walletAddress}
                                            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg transition-colors border border-white/10"
                                        >
                                            Firma Documento
                                        </button>
                                    </div>

                                    {docDetails.signers.length > 0 ? (
                                        <div className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                                            {docDetails.signers.map((s: string, i: number) => (
                                                <div key={i} className="flex items-center space-x-3 p-3 bg-black/40 rounded-lg border border-white/5">
                                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-700 to-gray-900"></div>
                                                    <span className="font-mono text-xs text-gray-400">{s}</span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500 italic">Nessuna firma presente.</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Feedback Message */}
                        {message && (
                            <div className={cn("mt-6 p-4 rounded-xl border text-center text-sm font-medium animate-in fade-in zoom-in duration-300",
                                message.type === 'error' ? "bg-red-950/20 border-red-900 text-red-400" : "bg-green-950/20 border-green-900 text-green-400"
                            )}>
                                {message.text}
                            </div>
                        )}
                    </div>
                )}

            </main>

            {/* Footer */}
            <footer className="border-t border-white/5 py-8 text-center text-gray-600 text-sm">
                <p>&copy; 2024 TrustChain Protocol. Secured by Ethereum.</p>
            </footer>
        </div>
    );
}
