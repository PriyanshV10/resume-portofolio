import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { uploadResume, validateResumeFile } from '../api/resume';
import DropZone from '../components/DropZone';
import ErrorBanner from '../components/ErrorBanner';
import LoadingStatus from '../components/LoadingStatus';

export default function UploadPage({ onProfileGenerated }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (searchParams.get('demo') === 'true') {
    return <Navigate to="/portfolio?demo=true" replace />;
  }

  const handleFileSelect = (file) => {
    const validationError = validateResumeFile(file);
    if (validationError) {
      setSelectedFile(null);
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage('');
    setSelectedFile(file);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setErrorMessage('');
  };

  const submitResume = async () => {
    if (!selectedFile || isLoading) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const profileData = await uploadResume(selectedFile);
      onProfileGenerated(profileData);
      navigate('/portfolio');
    } catch (err) {
      setErrorMessage(err.message || 'Something went wrong while generating your portfolio.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 px-4 py-12">
      <div className="w-full max-w-xl">
        <header className="mb-8 text-center">
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-700">
            PDF to Static Website
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Resume to Portfolio
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Upload your PDF resume and turn it into a clean, responsive portfolio in seconds.
          </p>
        </header>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="space-y-5">
            <DropZone
              file={selectedFile}
              disabled={isLoading}
              onFileSelect={handleFileSelect}
              onClear={handleClearFile}
            />

            {errorMessage && (
              <ErrorBanner
                message={errorMessage}
                canRetry={Boolean(selectedFile) && !isLoading}
                onRetry={submitResume}
                onDismiss={() => setErrorMessage('')}
              />
            )}

            {isLoading && <LoadingStatus />}

            <button
              type="button"
              onClick={submitResume}
              disabled={!selectedFile || isLoading}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
            >
              {isLoading ? 'Generating portfolio...' : 'Generate portfolio'}
            </button>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          Your resume is processed on demand and never stored in a database.
        </p>
      </div>
    </main>
  );
}
