import { useEffect, useState } from 'react'

type Book = {
  bookID: number
  title: string
  author: string
  publisher: string
  isbn: string
  classification: string
  category: string
  pageCount: number
  price: number
}

type BooksResponse = {
  books: Book[]
  totalBooks: number
  page: number
  pageSize: number
  totalPages: number
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000'

function App() {
  const [books, setBooks] = useState<Book[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [totalPages, setTotalPages] = useState(1)
  const [totalBooks, setTotalBooks] = useState(0)
  const [sort, setSort] = useState<'title_asc' | 'title_desc'>('title_asc')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/books?page=${page}&pageSize=${pageSize}&sort=${sort}`,
        )

        if (!response.ok) {
          throw new Error('Unable to fetch books from the API.')
        }

        const data: BooksResponse = await response.json()
        setBooks(data.books)
        setTotalPages(data.totalPages)
        setTotalBooks(data.totalBooks)
      } catch {
        setError('Could not load books. Make sure the API is running on localhost:5000.')
      } finally {
        setLoading(false)
      }
    }

    fetchBooks()
  }, [page, pageSize, sort])

  return (
    <div className="container py-4">
      <h1 className="mb-4">Online Bookstore</h1>

      <div className="d-flex flex-wrap gap-3 align-items-end mb-3">
        <div>
          <label className="form-label mb-1">Results per page</label>
          <select
            className="form-select"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setPage(1)
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
          </select>
        </div>

        <div>
          <label className="form-label mb-1">Sort by title</label>
          <select
            className="form-select"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as 'title_asc' | 'title_desc')
              setPage(1)
            }}
          >
            <option value="title_asc">A to Z</option>
            <option value="title_desc">Z to A</option>
          </select>
        </div>

        <div className="ms-auto fw-semibold">Total Books: {totalBooks}</div>
      </div>

      {loading && <div className="alert alert-info">Loading books...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <>
          <div className="table-responsive">
            <table className="table table-striped table-bordered align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Publisher</th>
                  <th>ISBN</th>
                  <th>Classification</th>
                  <th>Category</th>
                  <th>Pages</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.bookID}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.publisher}</td>
                    <td>{book.isbn}</td>
                    <td>{book.classification}</td>
                    <td>{book.category}</td>
                    <td>{book.pageCount}</td>
                    <td>${book.price.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-center align-items-center gap-3">
            <button
              className="btn btn-outline-primary"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </button>

            <nav aria-label="Books pagination">
              <ul className="pagination mb-0">
                {pageNumbers.map((pageNumber) => (
                  <li
                    key={pageNumber}
                    className={`page-item ${pageNumber === page ? 'active' : ''}`}
                  >
                    <button className="page-link" onClick={() => setPage(pageNumber)}>
                      {pageNumber}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <button
              className="btn btn-outline-primary"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default App
