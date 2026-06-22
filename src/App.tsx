"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from "react";
import {
  FixedSizeList as List,
  type ListChildComponentProps,
} from "react-window";

import "./App.css";

type Customer = {
  id: number;
  avatar: string;
  customerName: string;
  phoneNo: string;
  score: number;
  email: string;
  lastMessageSentAt: string;
  addedBy: string;
};

// Generate 1M customers
const allCustomers: Customer[] = Array.from({ length: 1_000_000 }, (_, i) => ({
  id: i + 1,
  avatar: "/user.png",
  customerName: `Customer ${i + 1}`,
  phoneNo: `+91 1234567890`,
  score: Math.floor(Math.random() * 41) + 60,
  email: `john.doe@gmail.com`,
  lastMessageSentAt: "July 12, 2024, 12:45 PM",
  addedBy: "Kartikey Mishra",
}));

// Memoized row
const Row = React.memo(
  ({
    index,
    style,
    data,
  }: ListChildComponentProps<{
    rows: Customer[];
    selected: Set<number>;
    toggle: (id: number) => void;
  }>) => {
    const { rows, selected, toggle } = data;
    const customer = rows[index];
    return (
      <div style={style} className="row">
        <input
          type="checkbox"
          checked={selected.has(customer.id)}
          onChange={() => toggle(customer.id)}
        />
        <div className="customer-info">
          <img
            src={customer.avatar}
            alt={customer.customerName}
            width={28}
            height={28}
            className="avatar"
          />
          <span className="customer-name">{customer.customerName}</span>
        </div>
        <div>{customer.phoneNo}</div>
        <div>{customer.score}</div>
        <div className="truncate">{customer.email}</div>
        <div>{customer.lastMessageSentAt}</div>
        <div className="added-by">
          <img src="test_user-3-3.svg" alt="User Icon" className="user-icon" />
          <span>{customer.addedBy}</span>
        </div>
      </div>
    );
  }
);

export default function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Customer;
    direction: "asc" | "desc";
  } | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const listRef = useRef<List>(null);

  // Toggle row selection
  const toggleSelect = useCallback((id: number) => {
    setSelected((prev) => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  }, []);

  // Debounced search
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebounced(searchTerm), 250);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Filter
  const filteredData = useMemo(() => {
    if (!debounced) return allCustomers;
    const lower = debounced.toLowerCase();
    return allCustomers.filter(
      (c) =>
        c.customerName.toLowerCase().includes(lower) ||
        c.phoneNo.toLowerCase().includes(lower) ||
        c.email.toLowerCase().includes(lower) ||
        c.addedBy.toLowerCase().includes(lower)
    );
  }, [debounced]);

  // Sort
  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;
    const { key, direction } = sortConfig;
    return [...filteredData].sort((a, b) => {
      const valA = a[key];
      const valB = b[key];
      if (key === "customerName") {
        const numA = parseInt(String(valA).replace("Customer ", ""), 10);
        const numB = parseInt(String(valB).replace("Customer ", ""), 10);
        return direction === "asc" ? numA - numB : numB - numA;
      }
      if (typeof valA === "number" && typeof valB === "number") {
        return direction === "asc" ? valA - valB : valB - valA;
      }
      return direction === "asc"
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [filteredData, sortConfig]);

  // Reset scroll
  useEffect(() => {
    listRef.current?.scrollTo(0);
  }, [debounced, sortConfig]);

  const handleSort = (key: keyof Customer) => {
    setSortConfig((prev) =>
      prev && prev.key === key
        ? { key, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" }
    );
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <img src="doubletick-logo.png" alt="Logo" />
      </div>
      <hr className="divider" />

      {/* Title */}
      <div className="subtitle">
        All Customers
        <div className="badge">{sortedData.length}</div>
      </div>
      <hr className="divider" />

      {/* Search + Filters */}
      <div className="search-filter">
        <div className="search-group">
          <div className="search-box">
            <img
              src="test_Search-3.svg"
              alt="Search Icon"
              className="search-icon"
            />
            <input
              type="search"
              placeholder="Search Customers"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Filter Button */}
          <div
            className="filter-btn"
            onClick={() => setShowFilters((prev) => !prev)}
          >
            <img
              src="test_Filter.svg"
              alt="Filter Icon"
              className="filter-icon"
            />
            <span>Add Filters</span>
            {showFilters && (
              <div className="dropdown">
                <ul>
                  <li>Filter 1</li>
                  <hr />
                  <li>Filter 2</li>
                  <hr />
                  <li>Filter 3</li>
                  <hr />
                  <li>Filter 4</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="table">
        <div className="table-header">
          <div>
            <input
              type="checkbox"
              className="checkbox"
              onChange={(e) =>
                setSelected(
                  e.target.checked
                    ? new Set(sortedData.map((c) => c.id))
                    : new Set()
                )
              }
              checked={selected.size === sortedData.length}
            />
          </div>
          <div onClick={() => handleSort("customerName")} className="sortable">
            Customer
          </div>
          <div onClick={() => handleSort("phoneNo")} className="sortable">
            Phone
          </div>
          <div onClick={() => handleSort("score")} className="sortable">
            Score
          </div>
          <div onClick={() => handleSort("email")} className="sortable">
            Email
          </div>
          <div
            onClick={() => handleSort("lastMessageSentAt")}
            className="sortable"
          >
            Last message sent at
          </div>
          <div onClick={() => handleSort("addedBy")} className="sortable">
            Added by
          </div>
        </div>
        <List
          ref={listRef}
          height={1500}
          itemCount={sortedData.length}
          itemSize={50}
          width="100%"
          itemData={{ rows: sortedData, selected, toggle: toggleSelect }}
        >
          {Row}
        </List>
      </div>
    </div>
  );
}
