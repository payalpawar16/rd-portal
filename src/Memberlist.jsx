import { useState } from "react";
import { deleteUser } from "./api";

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default function Memberlist({ users, onEdit, onChanged, onView }) {
  const [q, setQ] = useState("");
  const list = users.filter((u) => !q || [u.name, u.adharno, u.acno].some((v) => String(v ?? "").toLowerCase().includes(q.toLowerCase())));

  async function remove(u) {
    if (!confirm(`Delete ${u.name}? This can't be undone.`)) return;
    try {
      await deleteUser(u.rid);
      onChanged?.();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Members</h2>
        <input className="search" placeholder="Search by name, Aadhaar or account" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>RD amount</th><th>Start date</th><th>Aadhaar</th><th>Nominee</th><th></th></tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.rid}>
                <td>{u.rid}</td>
                <td><button className="link" onClick={() => onView?.(u.rid)}>{u.name}</button></td>
                <td>{inr(u.rdamt)}</td>
                <td>{u.rddate || "—"}</td>
                <td>{u.adharno}</td>
                <td>{u.nname || "—"}</td>
                <td className="actions">
                  <button className="btn ghost sm" onClick={() => onEdit(u)}>Edit</button>
                  <button className="btn danger sm" onClick={() => remove(u)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="empty">{users.length ? "No members match your search." : "No members yet. Register the first one."}</p>}
      </div>
    </div>
  );
}