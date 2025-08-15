import type { ProjectDocument, ProjectDataSet } from './types';

// Helper to convert data URL to Blob for backwards compatibility
const dataUrlToBlob = (dataUrl: string): Blob => {
    const parts = dataUrl.split(',');
    const contentType = parts[0].split(':')[1].split(';')[0];
    const raw = window.atob(parts[1]);
    const rawLength = raw.length;
    const uInt8Array = new Uint8Array(rawLength);
    for (let i = 0; i < rawLength; ++i) {
        uInt8Array[i] = raw.charCodeAt(i);
    }
    return new Blob([uInt8Array], { type: contentType });
};

export const downloadFile = (file: ProjectDocument | ProjectDataSet) => {
    const fileName = file.name;
    const downloadUrl = file.downloadUrl || file.fileUrl;
    const fallbackDataUrl = file.fileContent;

    if (!fileName) {
        alert("Không có tên tệp để tải xuống.");
        return;
    }

    // Prefer the modern Vercel Blob URLs
    if (downloadUrl) {
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = fileName; // The 'download' attribute suggests a filename to the browser.
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } 
    // Fallback for older base64-encoded files
    else if (fallbackDataUrl) {
        try {
            const blob = dataUrlToBlob(fallbackDataUrl);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error creating download link from data URL:", error);
            alert("Đã xảy ra lỗi khi tạo tệp tải xuống.");
        }
    } else {
        alert("Không tìm thấy tệp để tải xuống.");
    }
};
