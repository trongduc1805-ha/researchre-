import type { ProjectDocument } from './types';

export const getFileExtension = (filename: string): ProjectDocument['type'] => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
        case 'pdf': return 'pdf'; case 'docx': case 'doc': return 'docx';
        case 'png': return 'png'; case 'jpg': case 'jpeg': return 'jpeg';
        case 'xls': case 'xlsx': return 'xls'; case 'txt': return 'txt';
        case 'csv': return 'csv';
        default: return 'other';
    }
};

export const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsText(file);
    });
};

export const countRecordsFromText = (content: string, extension?: string): number => {
    if (extension === 'csv' || extension === 'txt') {
        const lines = content.split('\n').filter(line => line.trim() !== '');
        if (lines.length > 1 && isNaN(parseInt(lines[0].split(',')[0], 10))) {
            return lines.length - 1; // Assume header row
        }
        return lines.length;
    }
    if (extension === 'json') {
      try {
        const data = JSON.parse(content);
        return Array.isArray(data) ? data.length : 1;
      } catch (e) { return 0; }
    }
    return 1;
};

export const normalizeString = (str: string): string => {
    if (!str) return '';
    return str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
};

export const parseDateString = (dateString: string): Date | null => {
    if (!dateString) {
        return null;
    }
    // Handles YYYY-MM-DD. `new Date()` parses this as UTC midnight.
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        return null;
    }
    // To prevent timezone issues where it might be displayed as the previous day
    // in some timezones, we adjust it to be midnight in the user's local timezone.
    const userTimezoneOffset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() + userTimezoneOffset);
};

const formatDateToYyyyMmDd = (date: Date): string => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const parseNaturalDate = (input: string): string | null => {
    const normalizedInput = normalizeString(input.trim().toLowerCase());
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (normalizedInput === 'hom nay') {
        return formatDateToYyyyMmDd(today);
    }
    if (normalizedInput === 'ngay mai') {
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        return formatDateToYyyyMmDd(tomorrow);
    }
    if (normalizedInput.includes('tuan sau')) {
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);
        return formatDateToYyyyMmDd(nextWeek);
    }

    // Match DD/MM/YYYY or DD-MM-YYYY
    const match = input.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (match) {
        const day = parseInt(match[1], 10);
        const month = parseInt(match[2], 10) - 1; // Month is 0-indexed
        const year = parseInt(match[3], 10);
        const date = new Date(year, month, day);
        if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
            return formatDateToYyyyMmDd(date);
        }
    }
    
    // Match YYYY-MM-DD (already valid)
    if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
        const date = new Date(input);
        if (!isNaN(date.getTime())) {
             return input;
        }
    }

    return null;
};