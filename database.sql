USE bd_inventario;
CREATE TABLE IF NOT EXISTS productos (
 id INT AUTO_INCREMENT PRIMARY KEY,
 codigo VARCHAR(40) NOT NULL UNIQUE,
 nombre VARCHAR(120) NOT NULL,
 descripcion VARCHAR(255) NOT NULL DEFAULT '',
 precio DECIMAL(10,2) NOT NULL CHECK (precio >= 0),
 stock INT NOT NULL CHECK (stock >= 0)
);
INSERT IGNORE INTO productos (codigo,nombre,descripcion,precio,stock) VALUES
('P001','Teclado','Teclado USB',45.00,10),('P002','Mouse','Mouse óptico',25.00,20),('P003','Monitor','Monitor 24 pulgadas',450.00,5);
