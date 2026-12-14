// Клиент REST API трёх микросервисов. Сайт и API живут на одном домене (ALB / nginx), поэтому пути относительные.
const BASE = window.QONAQ_API_BASE || "";

export class ApiError extends Error {
  constructor(status, detail) {
    super(typeof detail === "string" ? detail : `HTTP ${status}`);
    this.status = status;
    this.detail = detail;
  }
}

async function request(path, { method = "GET", params, body } = {}) {
  const url = new URL(BASE + path, location.origin);
  for (const [k, v] of Object.entries(params || {})) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  }
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(0, "network");
  }
  if (!res.ok) {
    let detail = null;
    try { detail = (await res.json()).detail; } catch { /* тело не JSON */ }
    throw new ApiError(res.status, detail);
  }
  return res.json();
}

const hotelCache = new Map();

export const api = {
  cities: () => request("/api/hotels/cities"),
  hotels: (params) => request("/api/hotels", { params }).then((list) => {
    list.forEach((h) => hotelCache.set(h.id, h));
    return list;
  }),
  hotel: async (id, fresh = false) => {
    if (!fresh && hotelCache.has(id)) return hotelCache.get(id);
    const h = await request(`/api/hotels/${id}`);
    hotelCache.set(id, h);
    return h;
  },
  rooms: (hotelId) => request(`/api/hotels/${hotelId}/rooms`),
  room: (id) => request(`/api/rooms/${id}`),
  busyRooms: (checkIn, checkOut) =>
    request("/api/bookings/busy-rooms", { params: { check_in: checkIn, check_out: checkOut } }),
  createBooking: (data) => request("/api/bookings", { method: "POST", body: data }),
  bookings: (email) => request("/api/bookings", { params: { guest_email: email } }),
  booking: (id) => request(`/api/bookings/${id}`),
  cancelBooking: (id) => request(`/api/bookings/${id}/cancel`, { method: "POST" }),
  summaries: (ids) => ids.length
    ? request("/api/reviews/summaries", { params: { hotel_ids: ids.join(",") } })
    : Promise.resolve({}),
  reviews: (hotelId, lang) => request("/api/reviews", { params: { hotel_id: hotelId, lang, limit: 50 } }),
  createReview: (data) => request("/api/reviews", { method: "POST", body: data }),
};
