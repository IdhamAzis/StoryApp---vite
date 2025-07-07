// Memecah URL menjadi segmen (resource dan id jika ada)
function extractPathnameSegments(path) {
  const splitUrl = path.split('/');

  return {
    resource: splitUrl[1] || null,
    id: splitUrl[2] || null,
  };
}

// Menggabungkan segmen menjadi path standar
function constructRouteFromSegments(pathSegments) {
  let pathname = '';

  if (pathSegments.resource) {
    pathname = pathname.concat(`/${pathSegments.resource}`);
  }

  if (pathSegments.id) {
    pathname = pathname.concat('/:id'); // digunakan jika ada id (dynamic route)
  }

  return pathname || '/';
}

// Mengambil hash URL (tanpa '#'), default ke '/'
export function getActivePathname() {
  return location.hash.replace('#', '') || '/';
}

// Mendapatkan route aktif untuk dicocokkan di routes
export function getActiveRoute() {
  const pathname = getActivePathname();
  const urlSegments = extractPathnameSegments(pathname);
  return constructRouteFromSegments(urlSegments);
}

// Fungsi lain jika dibutuhkan
export function parseActivePathname() {
  const pathname = getActivePathname();
  return extractPathnameSegments(pathname);
}

export function getRoute(pathname) {
  const urlSegments = extractPathnameSegments(pathname);
  return constructRouteFromSegments(urlSegments);
}

export function parsePathname(pathname) {
  return extractPathnameSegments(pathname);
}
