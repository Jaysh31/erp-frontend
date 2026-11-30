import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSearch,
  FaFilter,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
  FaBoxes,
  FaChevronDown,
  FaSpinner,
  FaEdit,
  FaTrash,
  FaEye,
  FaPlus,
} from 'react-icons/fa';
import "./OperationListing.css";
import '../Sales/SalesMobileTable.css';
import { useAdminTheme } from '../../admin-theme/AdminThemeContext';
import api from '../../services/api';

interface Operation {
  id: number;
  name: string;
  creation: string;
  modified: string;
  modified_by: string;
  owner: string;
  docstatus: number;
  idx: number;
  workstation: string;
  is_corrective_operation: number;
  create_job_card_based_on_batch_size: number;
  quality_inspection_template: string;
  batch_size: number;
  total_operation_time: number;
  description: string;
  _user_tags: string;
  _comments: string | null;
  _assign: string | null;
  workstation_name: string;
  _liked_by: string | null;
}

interface ApiResponse {
  success: number;
  data: Operation[];
}

export default function OperationList() {
  const navigate = useNavigate();
  const { theme } = useAdminTheme();

  const [operations, setOperations] = useState<Operation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [sortField] = useState<string>('creation');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // ─── Mobile expanded rows state ──────────────────────────────────
  const [expandedRows, setExpandedRows] = useState<Set<string | number>>(new Set());

  const toggleRowExpand = (id: string | number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ─── Fetch operations from API ────────────────────────────────────────────

  const fetchOperations = async () => {
    setLoading(true);
    setError(null);
    try {
      let url = '/operation';

      // Add search parameter if searchTerm exists
      if (searchTerm.trim()) {
        url += `?search=${encodeURIComponent(searchTerm.trim())}`;
      }

      const response = await api.get<ApiResponse>(url);

      if (response.data.success === 1) {
        const records = response.data.data || [];
        // Sort by ID in ascending order
        records.sort((a, b) => a.id - b.id);
        setOperations(records);
        setTotalItems(records.length);
      } else {
        setError('Failed to fetch operations');
        setOperations([]);
        setTotalItems(0);
      }
    } catch (err) {
      console.error('Error fetching operations:', err);
      setError('An error occurred while fetching operations');
      setOperations([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  // Fetch operations when search term changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOperations();
    }, 500); // Debounce search

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchOperations();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, itemsPerPage]);

  // ─── Filter and sort data ─────────────────────────────────────────────────

  const filteredAndSortedOperations = operations
    .filter(op => {
      // Safely handle null/undefined values by using optional chaining and fallback to empty string
      const name = op.name?.toLowerCase() || '';
      const description = op.description?.toLowerCase() || '';
      const workstation = op.workstation?.toLowerCase() || '';
      const search = searchTerm.toLowerCase();

      const matchesSearch = name.includes(search) ||
        description.includes(search) ||
        workstation.includes(search);

      const matchesStatus = statusFilter === 'all' ||
        (statusFilter === 'active' && op.docstatus === 0) ||
        (statusFilter === 'submitted' && op.docstatus === 1) ||
        (statusFilter === 'cancelled' && op.docstatus === 2);

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = (a.name || '').localeCompare(b.name || '');
          break;
        case 'creation':
          comparison = new Date(a.creation).getTime() - new Date(b.creation).getTime();
          break;
        case 'workstation':
          comparison = (a.workstation || '').localeCompare(b.workstation || '');
          break;
        case 'total_operation_time':
          comparison = a.total_operation_time - b.total_operation_time;
          break;
        default:
          comparison = 0;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  // Calculate total filtered items and pages
  const totalFilteredItems = filteredAndSortedOperations.length;

  // Calculate total pages - if itemsPerPage is greater than total items, totalPages should be 1
  const totalPages = Math.max(1, Math.ceil(totalFilteredItems / itemsPerPage));

  // Ensure current page is valid
  let validCurrentPage = currentPage;
  if (currentPage > totalPages) {
    validCurrentPage = totalPages;
    if (validCurrentPage !== currentPage) {
      setCurrentPage(validCurrentPage);
    }
  }
  if (currentPage < 1) {
    validCurrentPage = 1;
    if (validCurrentPage !== currentPage) {
      setCurrentPage(validCurrentPage);
    }
  }

  // Get paginated data - properly slice the data
  const startIndex = (validCurrentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalFilteredItems);
  const paginatedData = filteredAndSortedOperations.slice(startIndex, endIndex);

  // ─── Pagination ───────────────────────────────────────────────────────────

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const goToFirstPage = () => goToPage(1);
  const goToLastPage = () => goToPage(totalPages);
  const goToNextPage = () => goToPage(validCurrentPage + 1);
  const goToPrevPage = () => goToPage(validCurrentPage - 1);

  const handlePageSizeChange = (newSize: number) => {
    setItemsPerPage(newSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let startPage = Math.max(1, validCurrentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    if (endPage - startPage + 1 < maxVisible) startPage = Math.max(1, endPage - maxVisible + 1);
    for (let i = startPage; i <= endPage; i++) pages.push(i);
    return pages;
  };

  const getStartIndex = () => {
    if (totalFilteredItems === 0) return 0;
    return startIndex + 1;
  };

  const getEndIndex = () => {
    return endIndex;
  };

  // ─── Actions ─────────────────────────────────────────────────────────────

  const handleRowClick = (operation: Operation) => {
    navigate(`/operation/${operation.id}`, {
      state: { operationData: operation, mode: 'view' }
    });
  };

  const handleViewOperation = (operation: Operation) => {
    navigate(`/operation/${operation.id}`, {
      state: { operationData: operation, mode: 'view' }
    });
  };

  const handleEditOperation = (operation: Operation) => {
    navigate(`/operation/${operation.id}/edit`, {
      state: { operationData: operation }
    });
  };

  const handleDeleteOperation = async (operation: Operation) => {
    if (window.confirm(`Are you sure you want to delete operation "${operation.name}"?`)) {
      try {
        setDeletingId(operation.id);
        await api.delete(`/operation/${operation.id}`);
        await fetchOperations();
        alert('Operation deleted successfully');
      } catch (err) {
        console.error('Error deleting operation:', err);
        alert('Failed to delete operation');
      } finally {
        setDeletingId(null);
      }
    }
  };

  const handleAddOperation = () => {
    navigate('/operation/new');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setCurrentPage(1);
    fetchOperations();
  };

  // ─── Status Helpers ──────────────────────────────────────────────────────

  const getStatusBadge = (docstatus: number) => {
    switch (docstatus) {
      case 0:
        return <span className="op-status-badge op-status-active">Active</span>;
      case 1:
        return <span className="op-status-badge op-status-submitted">Submitted</span>;
      case 2:
        return <span className="op-status-badge op-status-cancelled">Cancelled</span>;
      default:
        return null;
    }
  };

  const getOperationType = (operation: Operation) => {
    return operation.is_corrective_operation === 1 ? 'Corrective' : 'Standard';
  };

  // ✅ FIX: The early `if (loading) return <PageLoader />` block has been
  //    REMOVED. Previously, every keystroke-triggered fetch set
  //    `loading = true`, which unmounted the entire page (including the
  //    search input) and caused focus/cursor loss while typing.
  //    The inline loading state (`{loading && <div className="op-loading">}`)
  //    further down in the JSX now handles the visual feedback, so the
  //    filter bar (and the search input) stays mounted and keeps focus.

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className={`op-page ${theme}`}>
      {/* Stats Cards */}


      {/* Search and Filter Bar */}
      <div className="op-filter-bar">
        <div className="op-filter-left">
          <div className="op-search-wrapper">
            <FaSearch className="op-search-icon" />
            <input
              type="text"
              placeholder="Search operations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="op-search-input"
            />
            {searchTerm && (
              <button className="op-search-clear" onClick={() => setSearchTerm('')}>
                <FaTimes size={12} />
              </button>
            )}
          </div>
        </div>
        <div className="bom-filter-right">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="op-filter-select"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="submitted">Submitted</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button className="op-sort-btn" onClick={() => {
            setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="9" y2="18" />
            </svg>
            Sort {sortDirection === 'asc' ? '↑' : '↓'}
          </button>
          <button
            className="op-btn-primary"
            onClick={handleAddOperation}
          >
            <FaPlus size={12} />
            Add Operation
          </button>
        </div>
      </div>

      {/* Active filters indicator */}
      {(searchTerm || statusFilter !== 'all') && (
        <div className="op-active-filters">
          <FaFilter size={12} style={{ color: '#3B82F6' }} />
          <span>Active filters:</span>
          {searchTerm && (
            <span><strong>Search:</strong> "{searchTerm}"</span>
          )}
          {statusFilter !== 'all' && (
            <span><strong>Status:</strong> {statusFilter}</span>
          )}
          <button
            onClick={clearFilters}
            className="op-clear-filters"
          >
            <FaTimes size={10} /> Clear All
          </button>
        </div>
      )}

      {/* Loading State — rendered inline (NOT as an early return) so the
          search input above never unmounts and keeps focus while typing. */}
      {loading && (
        <div className="op-loading">
          <FaSpinner className="spinning" size={24} />
          <p>Loading operations...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="op-error">
          <p>{error}</p>
          <button onClick={fetchOperations} className="op-retry-btn">
            Retry
          </button>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <>
          <div className="op-table-container sales-desktop-table-wrap">
            {paginatedData.length === 0 ? (
              <div className="op-empty-state">
                <div className="op-empty-content">
                  <FaBoxes size={48} />
                  <p>No operations found</p>
                  <span>Try adjusting your search criteria</span>
                </div>
              </div>
            ) : (
              <table className="op-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Workstation</th>
                    <th>Status</th>
                    <th>Type</th>
                    <th>Time (min)</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((row) => (
                    <tr
                      key={row.id}
                      className="op-tr"
                      onClick={() => handleRowClick(row)}
                    >
                      <td className="op-td-name">{row.name}</td>
                      <td>{row.workstation_name}</td>
                      <td>
                        {getStatusBadge(row.docstatus)}
                      </td>
                      <td>{getOperationType(row)}</td>
                      <td>{row.total_operation_time}</td>
                      <td className="op-td-meta">

                        <div className="op-action-buttons">
                          <button
                            className="op-action-btn op-action-view"
                            onClick={(e) => { e.stopPropagation(); handleViewOperation(row); }}
                            title="View"
                          >
                            <FaEye size={12} />
                          </button>
                          <button
                            className="op-action-btn op-action-edit"
                            onClick={(e) => { e.stopPropagation(); handleEditOperation(row); }}
                            title="Edit"
                          >
                            <FaEdit size={12} />
                          </button>
                          <button
                            className="op-action-btn op-action-delete"
                            onClick={(e) => { e.stopPropagation(); handleDeleteOperation(row); }}
                            disabled={deletingId === row.id}
                            title="Delete"
                          >
                            {deletingId === row.id ? <FaSpinner className="spinning" size={12} /> : <FaTrash size={12} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>


          {/* Mobile Table Section (Customer, Status + Dropdown Button -> Date, Amount, Actions) */}
          <div className="sales-mobile-list-wrap">
            <div className="sales-mobile-list-header">
              <div className="sales-mobile-th-primary">
                <span className="sales-mobile-th-cell">Name	</span>
                <span className="sales-mobile-th-sep">•</span>
                <span className="sales-mobile-th-cell">Warehouse Name</span>
              </div>
              <div className="sales-mobile-th-right">
                <span className="sales-count-label">
                  {totalItems > 0
                    ? `${getStartIndex()}–${getEndIndex()}`
                    : '0'} of {totalItems}
                </span>
              </div>
            </div>

            {paginatedData.length === 0 ? (
              <div className="qt-empty-state">
                <div className="qt-empty-content">
                  <p>No warehouses found</p>
                  <span>Try adjusting your search criteria</span>
                </div>
              </div>
            ) : (
              <div className="sales-mobile-cards">
                {paginatedData.map((row) => {
                  const isExpanded = expandedRows.has(row.id);
                  return (
                    <div
                      key={row.id}
                      className={`sales-mobile-card ${isExpanded ? "sales-mobile-card-expanded" : ""}`}
                    >
                      {/* Card Header: Customer, Status and Dropdown Button */}
                      <div
                        className="sales-mobile-card-header"
                        onClick={() => toggleRowExpand(row.id)}
                      >
                        <div className="sales-mobile-card-primary">
                          <div className="sales-mobile-card-primary-row">
                            <span
                              className="sales-mobile-item-name">
                              {row.name}
                            </span>
                            <span className="sales-mobile-header-badge">
                              <span className="wl-td wl-td-name">
                                {row.workstation_name}
                              </span>
                            </span>
                          </div>
                        </div>

                        {/* Dropdown Button */}
                        <button
                          type="button"
                          className={`sales-mobile-dropdown-btn ${isExpanded ? "expanded" : ""}`}
                          onClick={(e) => toggleRowExpand(row.id, e)}
                          aria-label={isExpanded ? "Collapse quotation details" : "Expand quotation details"}
                          title={isExpanded ? "Collapse" : "Expand"}
                        >
                          <FaChevronDown size={13} className="sales-mobile-chevron" />
                        </button>
                      </div>

                      {/* Dropdown Section: Date, Amount, Actions */}
                      {isExpanded && (
                        <div className="sales-mobile-card-details">
                          <div className="sales-mobile-detail-row">
                            <span className="sales-mobile-detail-label">Status	</span>
                            <span className="sales-mobile-detail-value">
                              {getStatusBadge(row.docstatus)}
                            </span>
                          </div>

                          <div className="sales-mobile-detail-row">
                            <span className="sales-mobile-detail-label">Type	</span>
                            <span className="sales-mobile-detail-value sales-amount-highlight">
                              {getOperationType(row)}
                            </span>
                          </div>

                          <div className="sales-mobile-detail-row">
                            <span className="sales-mobile-detail-label">Time (min)</span>
                            <span className="sales-mobile-detail-value">
                              {row.total_operation_time}
                            </span>
                          </div>

                          <div className="sales-mobile-detail-footer">
                            <span className="sales-mobile-card-meta-text">
                              {/*rowNumber} of {totalRecords*/}
                            </span>
                            <div className="sales-mobile-action-buttons">
                              <button
                                className="op-action-btn op-action-view"
                                onClick={(e) => { e.stopPropagation(); handleViewOperation(row); }}
                                title="View"
                              >
                                <FaEye size={12} />
                              </button>
                              <button
                                className="op-action-btn op-action-edit"
                                onClick={(e) => { e.stopPropagation(); handleEditOperation(row); }}
                                title="Edit"
                              >


                                <FaEdit size={12} />
                              </button>
                              <button
                                className="op-action-btn op-action-delete"
                                onClick={(e) => { e.stopPropagation(); handleDeleteOperation(row); }}
                                disabled={deletingId === row.id}
                                title="Delete"
                              >
                                {deletingId === row.id ? <FaSpinner className="spinning" size={12} /> : <FaTrash size={12} />}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}




      {/* Pagination - Always show when there are items */}
      {totalFilteredItems > 0 && (
        <div className="op-pagination">
          <div className="op-pagination-left">
            <span className="op-pagination-label">Show:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="op-page-size-select"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="op-pagination-label">entries</span>
          </div>

          {/* Pagination controls */}
          <div className="op-pagination-center">
            <button
              onClick={goToFirstPage}
              disabled={validCurrentPage === 1 || totalPages <= 1}
              className="op-page-btn"
            >
              <FaAngleDoubleLeft size={12} />
            </button>
            <button
              onClick={goToPrevPage}
              disabled={validCurrentPage === 1 || totalPages <= 1}
              className="op-page-btn"
            >
              <FaChevronLeft size={12} />
            </button>

            {/* Show page numbers */}
            {getPageNumbers().map(page => (
              <button
                key={page}
                onClick={() => goToPage(page)}
                className={`op-page-btn ${validCurrentPage === page ? 'op-page-btn-active' : ''}`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={goToNextPage}
              disabled={validCurrentPage === totalPages || totalPages <= 1}
              className="op-page-btn"
            >
              <FaChevronRight size={12} />
            </button>
            <button
              onClick={goToLastPage}
              disabled={validCurrentPage === totalPages || totalPages <= 1}
              className="op-page-btn"
            >
              <FaAngleDoubleRight size={12} />
            </button>
          </div>

          <div className="op-pagination-right">
            <span className="op-pagination-info">
              Showing {getStartIndex()} to {getEndIndex()} of {totalFilteredItems} entries
            </span>
          </div>
        </div>
      )}

    </div>
  );
}