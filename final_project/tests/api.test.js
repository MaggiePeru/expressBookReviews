const request = require('supertest');
const app = require('../app.js');

const usuario = { username: 'ana', password: 'Clave#123' };

describe('Catálogo público', () => {
  test('GET / devuelve todos los libros', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(Object.keys(JSON.parse(res.text)).length).toBeGreaterThan(5);
  });

  test('GET /isbn/:isbn devuelve un libro', async () => {
    const res = await request(app).get('/isbn/1');
    expect(res.status).toBe(200);
    expect(JSON.parse(res.text).title).toBe('Things Fall Apart');
  });

  test('GET /isbn con ISBN inexistente da 404', async () => {
    const res = await request(app).get('/isbn/9999');
    expect(res.status).toBe(404);
  });

  test('GET /author/:author no distingue mayúsculas', async () => {
    const res = await request(app).get('/author/chinua%20achebe');
    expect(res.status).toBe(200);
    expect(JSON.parse(res.text)[0].title).toBe('Things Fall Apart');
  });

  test('GET /author con autor inexistente da 404', async () => {
    const res = await request(app).get('/author/nadie');
    expect(res.status).toBe(404);
  });

  test('GET /title/:title busca por título', async () => {
    const res = await request(app).get('/title/the%20divine%20comedy');
    expect(res.status).toBe(200);
    expect(JSON.parse(res.text)[0].author).toBe('Dante Alighieri');
  });

  test('GET /review/:isbn devuelve las reseñas', async () => {
    const res = await request(app).get('/review/1');
    expect(res.status).toBe(200);
  });
});

describe('Registro y login', () => {
  test('registro sin datos da 400', async () => {
    const res = await request(app).post('/register').send({});
    expect(res.status).toBe(400);
  });

  test('registro correcto y duplicado', async () => {
    const ok = await request(app).post('/register').send(usuario);
    expect(ok.status).toBe(201);
    const repetido = await request(app).post('/register').send(usuario);
    expect(repetido.status).toBe(409);
  });

  test('login con contraseña incorrecta da 401', async () => {
    const res = await request(app)
      .post('/customer/login')
      .send({ username: 'ana', password: 'mala' });
    expect(res.status).toBe(401);
  });

  test('login de usuario inexistente da 401', async () => {
    const res = await request(app)
      .post('/customer/login')
      .send({ username: 'nadie', password: 'x' });
    expect(res.status).toBe(401);
  });
});

describe('Reseñas (requieren sesión)', () => {
  test('sin iniciar sesión da 401', async () => {
    const res = await request(app).put('/customer/auth/review/1?review=hola');
    expect(res.status).toBe(401);
  });

  test('flujo completo: login, crear, ver y borrar reseña', async () => {
    const agente = request.agent(app);
    await agente.post('/register').send({ username: 'luis', password: 'Clave#123' });
    const login = await agente
      .post('/customer/login')
      .send({ username: 'luis', password: 'Clave#123' });
    expect(login.status).toBe(200);

    const crear = await agente.put('/customer/auth/review/2?review=Muy%20bueno');
    expect(crear.status).toBe(200);

    const ver = await agente.get('/review/2');
    expect(JSON.parse(ver.text).luis).toBe('Muy bueno');

    const sinTexto = await agente.put('/customer/auth/review/2');
    expect(sinTexto.status).toBe(400);

    const libroMalo = await agente.put('/customer/auth/review/9999?review=x');
    expect(libroMalo.status).toBe(404);

    const borrar = await agente.delete('/customer/auth/review/2');
    expect(borrar.status).toBe(200);

    const otraVez = await agente.delete('/customer/auth/review/2');
    expect(otraVez.status).toBe(404);
  });
});
