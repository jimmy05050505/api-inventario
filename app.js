require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
app.use(express.json());
const db = mysql.createPool({host:process.env.DB_HOST,user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME,decimalNumbers:true});
const wrap = fn => (req,res,next) => Promise.resolve(fn(req,res)).catch(next);
function producto(b) {
 if (!b || typeof b.codigo !== 'string' || !b.codigo.trim() || b.codigo.length>40 || typeof b.nombre !== 'string' || !b.nombre.trim() || b.nombre.length>120 || typeof (b.descripcion??'') !== 'string' || (b.descripcion??'').length>255 || typeof b.precio !== 'number' || !Number.isFinite(b.precio) || b.precio<0 || b.precio>99999999.99 || !Number.isInteger(b.stock) || b.stock<0 || b.stock>2147483647) return null;
 return [b.codigo.trim(),b.nombre.trim(),b.descripcion??'',b.precio,b.stock];
}
app.get('/',(req,res)=>res.json({mensaje:'API Inventario activa'}));
app.get('/api/productos',wrap(async(req,res)=>{const [rows]=await db.query('SELECT * FROM productos ORDER BY id DESC');res.json(rows)}));
app.post('/api/productos',wrap(async(req,res)=>{const p=producto(req.body);if(!p)return res.status(400).json({error:'Datos inválidos'});const [r]=await db.execute('INSERT INTO productos(codigo,nombre,descripcion,precio,stock) VALUES (?,?,?,?,?)',p);const [rows]=await db.execute('SELECT * FROM productos WHERE id=?',[r.insertId]);res.status(201).json(rows[0])}));
app.put('/api/productos/:id',wrap(async(req,res)=>{const p=producto(req.body);if(!p)return res.status(400).json({error:'Datos inválidos'});await db.execute('UPDATE productos SET codigo=?,nombre=?,descripcion=?,precio=?,stock=? WHERE id=?',[...p,req.params.id]);const [rows]=await db.execute('SELECT * FROM productos WHERE id=?',[req.params.id]);if(!rows.length)return res.status(404).json({error:'Producto no encontrado'});res.json(rows[0])}));
app.delete('/api/productos/:id',wrap(async(req,res)=>{const [r]=await db.execute('DELETE FROM productos WHERE id=?',[req.params.id]);if(!r.affectedRows)return res.status(404).json({error:'Producto no encontrado'});res.status(204).end()}));
app.use((err,req,res,next)=>{console.error(err.message);res.status(err.code==='ER_DUP_ENTRY'?409:err.status===400?400:500).json({error:err.code==='ER_DUP_ENTRY'?'Código duplicado':err.status===400?'JSON inválido':'Error del servidor'})});
(async()=>{try{await db.query('SELECT 1 FROM productos LIMIT 1');app.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('API ejecutándose correctamente en puerto '+(process.env.PORT||3000)))}catch(e){console.error('Error de base de datos:',e.message);process.exit(1)}})();
