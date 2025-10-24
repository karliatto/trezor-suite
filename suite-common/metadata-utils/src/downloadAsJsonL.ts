import { triggerWebDownloadFile } from '@suite-common/suite-utils';

export const downloadAsJsonL = (data: any[], filename: string): void => {
    try {
        // Maps each object to its JSON string representation
        const jsonlString = data.map(obj => JSON.stringify(obj)).join('\n');

        const blob = new Blob([jsonlString], { type: 'application/jsonl' });

        triggerWebDownloadFile(blob, filename);
    } catch (error) {
        throw new Error(`Exporting JSONL failed: ${error}`);
    }
};
