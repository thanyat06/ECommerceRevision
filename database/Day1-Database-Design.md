# E-Commerce Database Design - Day 1

## Database

ECommerceRevisionDb

## Database design principles

1. Use primary keys to uniquely identify records.
2. Use foreign keys to maintain referential integrity.
3. Use NOT NULL for mandatory fields.
4. Use UNIQUE for fields requiring unique values.
5. Use CHECK constraints for valid data ranges.
6. Use DEFAULT constraints where appropriate.
7. Avoid duplicate data through normalization.

## Normalization

### First Normal Form (1NF)
- Each column contains atomic values.
- No repeating groups.

### Second Normal Form (2NF)
- Must satisfy 1NF.
- Non-key attributes must depend on the entire candidate key.

### Third Normal Form (3NF)
- Must satisfy 2NF.
- No transitive dependency between non-key attributes.

## ER diagram

No business entities or relationships are created on Day 1.

The database will be extended in the scheduled implementation phases.

## Day 1 database status

- SQL Server database: ECommerceRevisionDb
- EF Core configured.
- ApplicationDbContext configured.
- Initial migration created.
- Database connectivity verified.
- No business tables created.