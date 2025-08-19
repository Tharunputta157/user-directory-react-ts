import "./styles.css";
import React, { useEffect, useMemo, useState } from "react";

const USERS_PER_PAGE = 20;

type Login = { uuid: string; username: string };
type Name = { first: string; last: string };
type Picture = { thumbnail: string };

export interface RandomUser {
  login: Login;
  name: Name;
  email: string;
  picture: Picture;
}

interface RandomUserApiResponse {
  results: RandomUser[];
}

export default function App(): JSX.Element {
  const [users, setUsers] = useState<RandomUser[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const fetchUsers = async (): Promise<void> => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://randomuser.me/api/?results=200");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as RandomUserApiResponse;
      setUsers(data.results ?? []);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch users. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchUsers();
  }, []);

  const totalPages = useMemo<number>(
    () => Math.max(1, Math.ceil(users.length / USERS_PER_PAGE)),
    [users.length]
  );

  const usersForPage = useMemo<RandomUser[]>(() => {
    const start = (currentPage - 1) * USERS_PER_PAGE;
    return users.slice(start, start + USERS_PER_PAGE);
  }, [users, currentPage]);

  const handlePageChange = (pageNumber: number): void => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRefresh = (): void => {
    void fetchUsers();
  };

  return (
    <div className="App">
      <h1>User Directory</h1>

      <div className="toolbar">
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="refresh-btn"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && !users.length ? <p>Loading users…</p> : null}

      {!loading && !error && (
        <>
          <div className="user-list">
            {usersForPage.map((user) => (
              <div className="user-card" key={user.login.uuid}>
                <img
                  src={user.picture.thumbnail}
                  alt={`${user.name.first} ${user.name.last}`}
                />
                <p>
                  <strong>Username:</strong> {user.login.username}
                </p>
                <p>
                  <strong>Name:</strong> {user.name.first} {user.name.last}
                </p>
                <p>
                  <strong>Email:</strong> {user.email}
                </p>
              </div>
            ))}
          </div>

          <div className="pagination" role="navigation" aria-label="Pagination">
            {Array.from({ length: totalPages }, (_, i) => {
              const page = i + 1;
              const isActive = currentPage === page;
              return (
                <button
                  key={page}
                  className={`page-btn ${isActive ? "active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => handlePageChange(page)}
                  disabled={loading}
                >
                  {page}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
