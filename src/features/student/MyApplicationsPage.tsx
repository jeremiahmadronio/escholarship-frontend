import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Download,
  Eye,
  FileSearch,
  FileText,
  FileX2,
  GraduationCap,
  LoaderCircle,
  MoreVertical,
  X,
} from 'lucide-react';
import { StatsGrid, type StatItem } from '../../components/ui/StatsCard';
import DataTable, {
  type DataTableColumn,
  type DataTableFilter,
} from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmModal from '../../components/ui/ConfirmModal';
import FeedbackModal, {
  type FeedbackVariant,
} from '../../components/ui/FeedbackModal';
import {
  studentScholarshipApi,
  type StudentApplicationDetail,
  type StudentApplicationStats,
  type StudentApplicationSummary,
} from '../../config/api/scholarship.api';

const formatShortDate = (iso: string | null): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatCurrency = (val: number | null): string | null => {
  if (val === null || val === undefined) return null;
  return `₱${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatGrantBenefit = (row: StudentApplicationSummary): string => {
  if (row.monthlyAllowance !== null && row.monthlyAllowance !== undefined) {
    return `₱${row.monthlyAllowance.toLocaleString('en-US', {
      maximumFractionDigits: 0,
    })} / mo`;
  }
  if (row.tuitionSubsidy !== null && row.tuitionSubsidy !== undefined) {
    return `₱${row.tuitionSubsidy.toLocaleString('en-US', {
      maximumFractionDigits: 0,
    })} / sem`;
  }
  return '—';
};

const getStatusBadgeProps = (
  status: string
): { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' } => {
  switch (status.toUpperCase()) {
    case 'APPROVED':
      return { label: 'Approved', tone: 'success' };
    case 'REJECTED':
    case 'CLOSED':
      return { label: 'Rejected', tone: 'danger' };
    case 'CANCELLED':
      return { label: 'Cancelled', tone: 'danger' };
    default:
      return { label: 'Under Review', tone: 'warning' };
  }
};

const isUnderReviewStatus = (status: string) => {
  const upper = status.toUpperCase();
  return (
    upper !== 'APPROVED' &&
    upper !== 'REJECTED' &&
    upper !== 'CLOSED' &&
    upper !== 'CANCELLED'
  );
};

const MyApplicationsPage = () => {
  const [stats, setStats] = useState<StudentApplicationStats | null>(null);
  const [applications, setApplications] = useState<StudentApplicationSummary[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedApp, setSelectedApp] =
    useState<StudentApplicationSummary | null>(null);
  const [fullDetails, setFullDetails] =
    useState<StudentApplicationDetail | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [downloadingDocId, setDownloadingDocId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] =
    useState<StudentApplicationSummary | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [feedback, setFeedback] = useState<{
    open: boolean;
    variant: FeedbackVariant;
    title: string;
    message: string;
  }>({
    open: false,
    variant: 'success',
    title: '',
    message: '',
  });
  const [actionMenu, setActionMenu] = useState<{
    row: StudentApplicationSummary;
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!actionMenu) return;
    const close = () => setActionMenu(null);
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [actionMenu]);

  const handleOpenActionMenu = (
    e: MouseEvent<HTMLButtonElement>,
    row: StudentApplicationSummary
  ) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setActionMenu((prev) =>
      prev?.row.id === row.id
        ? null
        : {
            row,
            top: rect.bottom + 6,
            left: Math.max(12, rect.right - 168),
          }
    );
  };

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [statsRes, listRes] = await Promise.all([
        studentScholarshipApi.getMyApplicationStats(),
        studentScholarshipApi.listMyApplications(),
      ]);
      if (statsRes.data) setStats(statsRes.data);
      if (listRes.data) setApplications(listRes.data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to load applications.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const statItems: StatItem[] = useMemo(
    () => [
      {
        label: 'Total Submitted',
        value: stats?.totalSubmitted ?? 0,
        sublabel: 'Active applications',
        icon: FileText,
      },
      {
        label: 'Under Review',
        value: stats?.underReview ?? 0,
        sublabel: 'Evaluation in progress',
        icon: FileSearch,
      },
      {
        label: 'Grants Awarded',
        value: stats?.approved ?? 0,
        sublabel: 'Active scholar beneficiary',
        icon: GraduationCap,
      },
      {
        label: 'Rejected / Closed',
        value: stats?.rejected ?? 0,
        sublabel: 'Not qualified',
        icon: FileX2,
      },
    ],
    [stats]
  );

  const filters: DataTableFilter<StudentApplicationSummary>[] = useMemo(
    () => [
      { key: 'all', label: 'All' },
      {
        key: 'review',
        label: 'Under Review',
        predicate: (row) => isUnderReviewStatus(row.status),
      },
      {
        key: 'approved',
        label: 'Approved',
        predicate: (row) => row.status.toUpperCase() === 'APPROVED',
      },
      {
        key: 'rejected',
        label: 'Rejected',
        predicate: (row) => {
          const upper = row.status.toUpperCase();
          return upper === 'REJECTED' || upper === 'CLOSED';
        },
      },
      {
        key: 'cancelled',
        label: 'Cancelled',
        predicate: (row) => row.status.toUpperCase() === 'CANCELLED',
      },
    ],
    []
  );

  const columns: DataTableColumn<StudentApplicationSummary>[] = useMemo(
    () => [
      {
        key: 'program',
        header: 'Scholarship Program',
        render: (row) => (
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {row.scholarshipTitle}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              {row.referenceCode}
            </p>
          </div>
        ),
      },
      {
        key: 'provider',
        header: 'Provider Agency',
        render: (row) => (
          <span className="text-sm font-medium text-slate-700">
            {row.providerName}
          </span>
        ),
      },
      {
        key: 'grant',
        header: 'Grant Benefit',
        render: (row) => (
          <span className="text-sm font-bold text-primary">
            {formatGrantBenefit(row)}
          </span>
        ),
      },
      {
        key: 'date',
        header: 'Date Applied',
        render: (row) => (
          <span className="text-sm text-slate-600">
            {formatShortDate(row.submittedAt)}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => {
          const badge = getStatusBadgeProps(row.status);
          return <StatusBadge label={badge.label} tone={badge.tone} />;
        },
      },
      {
        key: 'actions',
        header: 'Actions',
        align: 'right',
        render: (row) => (
          <button
            type="button"
            onClick={(e) => handleOpenActionMenu(e, row)}
            aria-label={`Actions for ${row.scholarshipTitle}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            <MoreVertical size={16} />
          </button>
        ),
      },
    ],
    []
  );

  const handleOpenDetails = (row: StudentApplicationSummary) => {
    setSelectedApp(row);
    setFullDetails(null);
    setIsLoadingDetails(true);
    void studentScholarshipApi
      .getMyApplicationDetails(row.id)
      .then((res) => {
        if (res.data) setFullDetails(res.data);
      })
      .catch(() => {
        // Keep summary fallback if detail fetch fails
      })
      .finally(() => setIsLoadingDetails(false));
  };

  const handleOpenDocument = async (
    applicationId: number,
    documentId: number,
    filename: string
  ) => {
    setDownloadingDocId(documentId);
    try {
      const blob = await studentScholarshipApi.getMyApplicationDocumentBlob(
        applicationId,
        documentId
      );
      const url = URL.createObjectURL(blob);
      const win = window.open(url, '_blank', 'noopener,noreferrer');
      if (!win) {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      setFeedback({
        open: true,
        variant: 'error',
        title: 'Unable to Open Document',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to load the uploaded document.',
      });
    } finally {
      setDownloadingDocId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setIsCancelling(true);
    try {
      await studentScholarshipApi.cancelMyApplication(cancelTarget.id);
      const cancelledTitle = cancelTarget.scholarshipTitle;
      setCancelTarget(null);
      await loadData();
      setFeedback({
        open: true,
        variant: 'success',
        title: 'Application Cancelled',
        message: `Your application for "${cancelledTitle}" has been cancelled. You can re-apply anytime before the deadline.`,
      });
    } catch (err) {
      setCancelTarget(null);
      setFeedback({
        open: true,
        variant: 'error',
        title: 'Cancellation Failed',
        message:
          err instanceof Error
            ? err.message
            : 'Unable to cancel application.',
      });
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Applications
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track evaluation status and decision updates for your submitted
          applications.
        </p>
      </div>

      <StatsGrid items={statItems} />

      {errorMessage ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
          {errorMessage}
        </div>
      ) : isLoading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">
          Loading your applications...
        </div>
      ) : (
        <DataTable
          data={applications}
          columns={columns}
          rowKey={(row) => row.id}
          searchPlaceholder="Search by scholarship, provider, or reference code..."
          searchFilter={(row, q) =>
            `${row.scholarshipTitle} ${row.providerName} ${row.referenceCode}`
              .toLowerCase()
              .includes(q)
          }
          filters={filters}
          filterVariant="tabs"
          emptyMessage="You haven't submitted any scholarship applications yet."
        />
      )}

      {/* Row Action Menu Portal */}
      {actionMenu &&
        createPortal(
          <div
            style={{ top: actionMenu.top, left: actionMenu.left }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-50 w-44 rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl shadow-slate-900/10"
          >
            <button
              type="button"
              onClick={() => {
                const target = actionMenu.row;
                setActionMenu(null);
                handleOpenDetails(target);
              }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Eye size={14} className="text-slate-400" />
              View details
            </button>
            {isUnderReviewStatus(actionMenu.row.status) && (
              <button
                type="button"
                onClick={() => {
                  const target = actionMenu.row;
                  setActionMenu(null);
                  setCancelTarget(target);
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <X size={14} className="text-rose-500" />
                Cancel application
              </button>
            )}
          </div>,
          document.body
        )}

      {/* Application Full Details Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close modal"
            onClick={() => setSelectedApp(null)}
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-xs"
          />
          <div className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            {/* Sticky Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">
                    {selectedApp.referenceCode}
                  </span>
                  <StatusBadge
                    label={getStatusBadgeProps(selectedApp.status).label}
                    tone={getStatusBadgeProps(selectedApp.status).tone}
                  />
                </div>
                <h2 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900">
                  {selectedApp.scholarshipTitle}
                </h2>
                <p className="mt-0.5 text-sm font-medium text-slate-500">
                  {selectedApp.providerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close"
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {fullDetails?.scholarshipDescription && (
                <p className="text-sm leading-relaxed text-slate-600">
                  {fullDetails.scholarshipDescription}
                </p>
              )}

              {/* Grant & Timeline Strip */}
              <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 px-5 py-4 sm:grid-cols-5">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Monthly Stipend
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {formatCurrency(
                      fullDetails?.monthlyAllowance ??
                        selectedApp.monthlyAllowance
                    ) ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Tuition Subsidy
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {formatCurrency(
                      fullDetails?.tuitionSubsidy ?? selectedApp.tuitionSubsidy
                    ) ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Book Allowance
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {formatCurrency(fullDetails?.bookAllowance ?? null) ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Date Applied
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {formatShortDate(selectedApp.submittedAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400">Deadline</p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {fullDetails?.applicationEnd
                      ? formatShortDate(fullDetails.applicationEnd)
                      : 'Open'}
                  </p>
                </div>
              </div>

              {isLoadingDetails ? (
                <div className="flex h-36 items-center justify-center text-sm text-slate-500">
                  <span className="inline-flex items-center gap-2">
                    <LoaderCircle
                      size={16}
                      className="animate-spin text-slate-500"
                    />
                    Loading application details...
                  </span>
                </div>
              ) : (
                fullDetails && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                    {/* Left Column: Academic / TOR Verification + Feedback */}
                    <div className="space-y-4 md:col-span-5">
                      <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          TOR &amp; Academic Details
                        </p>
                        <dl className="mt-3 divide-y divide-slate-100 text-xs">
                          <div className="flex items-center justify-between gap-3 py-2">
                            <dt className="text-slate-500">Applicant Name</dt>
                            <dd className="text-right font-semibold text-slate-900">
                              {fullDetails.extractedName || '—'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-3 py-2">
                            <dt className="text-slate-500">Extracted GWA</dt>
                            <dd className="text-right font-semibold text-slate-900">
                              {fullDetails.extractedGwa !== null &&
                              fullDetails.extractedGwa !== undefined
                                ? fullDetails.extractedGwa.toFixed(2)
                                : '—'}
                              {fullDetails.studentGwa !== null &&
                                fullDetails.studentGwa !== undefined && (
                                  <span className="ml-1 font-normal text-slate-400">
                                    (Profile:{' '}
                                    {fullDetails.studentGwa.toFixed(2)})
                                  </span>
                                )}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-3 py-2">
                            <dt className="text-slate-500">TOR Check</dt>
                            <dd className="text-right font-semibold text-slate-900">
                              {selectedApp.matchPriority === 'FULL_MATCH'
                                ? 'Full Match'
                                : 'Needs Review'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-3 py-2">
                            <dt className="text-slate-500">Year Level</dt>
                            <dd className="text-right font-semibold text-slate-900">
                              {fullDetails.extractedYearLevel || '—'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-3 py-2">
                            <dt className="text-slate-500">School</dt>
                            <dd className="max-w-[60%] truncate text-right font-semibold text-slate-900">
                              {fullDetails.extractedSchool || '—'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-3 pt-2">
                            <dt className="text-slate-500">Course</dt>
                            <dd className="max-w-[60%] truncate text-right font-semibold text-slate-900">
                              {fullDetails.extractedCourse || '—'}
                            </dd>
                          </div>
                        </dl>

                        {fullDetails.gwaCheckNotes && (
                          <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs leading-relaxed text-slate-500">
                            {fullDetails.gwaCheckNotes}
                          </p>
                        )}
                      </div>

                      {fullDetails.reviewRemarks && (
                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Provider Feedback
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            {fullDetails.reviewRemarks}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Right Column: Documents + Essays */}
                    <div className="space-y-4 md:col-span-7">
                      <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Submitted Documents ({fullDetails.documents.length})
                        </p>
                        {fullDetails.documents.length > 0 ? (
                          <div className="mt-3 divide-y divide-slate-100">
                            {fullDetails.documents.map((doc) => (
                              <div
                                key={doc.id}
                                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <FileText
                                    size={16}
                                    className="shrink-0 text-slate-400"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold text-slate-800">
                                      {doc.requirementLabel}
                                    </p>
                                    <p className="truncate text-[11px] text-slate-400">
                                      {doc.originalFilename} ·{' '}
                                      {formatFileSize(doc.fileSizeBytes)}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={downloadingDocId === doc.id}
                                  onClick={() =>
                                    void handleOpenDocument(
                                      fullDetails.id,
                                      doc.id,
                                      doc.originalFilename
                                    )
                                  }
                                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                                >
                                  {downloadingDocId === doc.id ? (
                                    <LoaderCircle
                                      size={13}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Download size={13} />
                                  )}
                                  View
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-slate-400">
                            No documents attached.
                          </p>
                        )}
                      </div>

                      {fullDetails.essays.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Essay Responses ({fullDetails.essays.length})
                          </p>
                          <div className="mt-3 space-y-3">
                            {fullDetails.essays.map((essay, idx) => (
                              <div
                                key={essay.id}
                                className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-xs font-semibold text-slate-800">
                                    {idx + 1}. {essay.prompt}
                                  </p>
                                  <span className="shrink-0 text-[11px] text-slate-400">
                                    {essay.wordCount}/{essay.maxWords}
                                  </span>
                                </div>
                                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                                  {essay.answerText}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Sticky Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4">
              <div>
                {isUnderReviewStatus(selectedApp.status) && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedApp;
                      setSelectedApp(null);
                      setCancelTarget(target);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    Cancel Application
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Application"
        message={
          cancelTarget
            ? `Are you sure you want to cancel your application for "${cancelTarget.scholarshipTitle}"? It will no longer be reviewed by the provider.`
            : ''
        }
        confirmLabel="Cancel Application"
        cancelLabel="Keep Application"
        variant="danger"
        isConfirming={isCancelling}
        onConfirm={() => void handleConfirmCancel()}
        onClose={() => {
          if (!isCancelling) setCancelTarget(null);
        }}
      />

      <FeedbackModal
        open={feedback.open}
        variant={feedback.variant}
        title={feedback.title}
        message={feedback.message}
        onClose={() => setFeedback((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};

export default MyApplicationsPage;
