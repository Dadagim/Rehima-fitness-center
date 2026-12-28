import Button from "./Button.jsx";

function Pagination({ page, currentPage, onPageChange }) {
    if (!page || page.count <= 25) return null;

    const pageCount = Math.ceil(page.count / 25);

    return (
        <nav className="mt-4 flex items-center justify-between gap-3" aria-label="Pagination">
            <Button
                type="button"
                variant="outline"
                disabled={!page.previous}
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            >
                Previous
            </Button>
            <span className="text-sm">Page {currentPage} of {pageCount} · {page.count} total</span>
            <Button
                type="button"
                variant="outline"
                disabled={!page.next}
                onClick={() => onPageChange(currentPage + 1)}
            >
                Next
            </Button>
        </nav>
    );
}

export default Pagination;
