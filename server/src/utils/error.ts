export const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error) {
        return error.message;
    }
    
    return 'Internal server error';
};

export const isMongoDuplicateKeyError = (error: unknown): error is { code: number } => {
    return typeof error === 'object' && error !== null && 'code' in error && (error as { code: number }).code === 11000;
};
