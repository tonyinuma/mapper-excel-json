import { useRef, useState } from 'react';

import { sheetToRecords } from './sheetToRecords';

export default function ExcelConverter() {
    const dialog = useRef<HTMLDialogElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const [json, setJson] = useState('');
    const [message, setMessage] = useState('');

    async function convert(file?: File) {
        setJson('');
        setMessage('');
        if (!file) return;
        if (!file.name.toLowerCase().endsWith('.xlsx')) {
            setMessage('Selecciona un archivo .xlsx.');
            return;
        }

        setMessage('Leyendo el archivo…');
        try {
            const { readSheet } = await import('read-excel-file/browser');
            const rows = await readSheet(file, 1);
            if (input.current?.files?.[0] !== file) return;
            setJson(JSON.stringify(sheetToRecords(rows), null, 2));
            setMessage(rows.length ? 'Conversión completada.' : 'La primera hoja está vacía.');
        } catch {
            if (input.current?.files?.[0] === file)
                setMessage('No se pudo leer el archivo. Comprueba que sea un Excel .xlsx válido.');
        }
    }

    function reset() {
        if (input.current) input.current.value = '';
        setJson('');
        setMessage('');
    }

    return (
        <>
            <button
                type="button"
                aria-haspopup="dialog"
                className="relative rounded bg-white px-4 py-2 text-zinc-900 underline underline-offset-4"
                onClick={() => dialog.current?.showModal()}
            >
                Convertir Excel a JSON
            </button>
            <dialog
                ref={dialog}
                onClose={reset}
                aria-labelledby="converter-title"
                className="m-auto max-h-[90vh] w-xl max-w-[92vw] overscroll-contain rounded-xl bg-white p-6 text-zinc-900 shadow-lg backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/40"
            >
                <h2 id="converter-title" className="text-xl font-semibold">
                    Convertir Excel a JSON
                </h2>
                <p className="my-3">
                    La primera fila de la primera hoja se usa como encabezado. El archivo se procesa en tu navegador.
                </p>
                <label className="block font-medium">
                    Archivo Excel (.xlsx)
                    <input
                        ref={input}
                        type="file"
                        accept=".xlsx"
                        className="my-2 block w-full rounded border p-2"
                        onChange={(event) => void convert(event.currentTarget.files?.[0])}
                    />
                </label>
                <p role="status" className="text-sm">
                    {message}
                </p>
                {json && (
                    <pre
                        aria-label="Resultado JSON"
                        className="mt-3 max-h-72 overflow-auto rounded bg-zinc-100 p-3 text-sm"
                    >
                        {json}
                    </pre>
                )}
                <button
                    type="button"
                    className="mt-4 rounded bg-zinc-900 px-4 py-2 text-white"
                    onClick={() => dialog.current?.close()}
                >
                    Cerrar
                </button>
            </dialog>
        </>
    );
}
