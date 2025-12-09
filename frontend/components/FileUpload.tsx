'use client';

import React, { useState, useCallback } from 'react';
import { Upload, File, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
    onHashGenerated: (hash: string, fileName: string) => void;
    reset?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onHashGenerated }) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const [isHashing, setIsHashing] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);

    const calculateHash = async (file: File) => {
        setIsHashing(true);
        setFileName(file.name);
        try {
            const buffer = await file.arrayBuffer();
            const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
            onHashGenerated('0x' + hashHex, file.name);
        } catch (err) {
            console.error('Error calculating hash:', err);
        } finally {
            setIsHashing(false);
        }
    };

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            calculateHash(e.dataTransfer.files[0]);
        }
    }, []);

    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            calculateHash(e.target.files[0]);
        }
    };

    return (
        <div className="w-full max-w-xl mx-auto mb-8">
            <div
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                className={cn(
                    "relative group border-2 border-dashed rounded-xl p-10 transition-all duration-300 ease-in-out cursor-pointer overflow-hidden",
                    isDragOver
                        ? "border-primary bg-primary/5 scale-[1.02]"
                        : "border-gray-800 hover:border-primary/50 hover:bg-gray-900/50"
                )}
            >
                <input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    onChange={onFileSelect}
                />

                <div className="flex flex-col items-center justify-center text-center space-y-4">
                    <div className={cn(
                        "p-4 rounded-full transition-colors duration-300",
                        isDragOver ? "bg-primary/20 text-primary" : "bg-gray-900 text-gray-500 group-hover:text-primary group-hover:bg-gray-800"
                    )}>
                        {isHashing ? (
                            <Loader2 className="w-10 h-10 animate-spin" />
                        ) : fileName ? (
                            <File className="w-10 h-10" />
                        ) : (
                            <Upload className="w-10 h-10" />
                        )}
                    </div>

                    <div className="space-y-1">
                        <h3 className={cn("text-lg font-semibold transition-colors", isDragOver ? "text-primary" : "text-gray-200")}>
                            {fileName ? "File Selezionato" : "Carica o Trascina il file"}
                        </h3>
                        <p className="text-sm text-gray-500">
                            {fileName ? fileName : "Supporta PDF, Immagini, Video (Max 50MB per performance)"}
                        </p>
                    </div>

                    {fileName && !isHashing && (
                        <span className="text-xs text-green-500 font-medium bg-green-950/30 px-3 py-1 rounded-full border border-green-900">
                            Hash Calcolato con Successo
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};
