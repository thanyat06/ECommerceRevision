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

# E-Commerce Database Design - Day 2

## Database

ECommerceRevisionDb

## Tables

### Categories

- Id: Primary Key
- Name: Required, Unique
- Description: Optional
- IsActive: Required
- CreatedAt: Required

### Products

- Id: Primary Key
- Name: Required
- Description: Optional
- Price: Required, greater than zero
- StockQuantity: Required, non-negative
- CategoryId: Foreign Key
- IsActive: Required
- CreatedAt: Required

## Relationship

One Category can contain multiple Products.

One Product belongs to one Category.

Relationship: One-to-Many.

## Constraints

- Category Name must be unique.
- Product Price must be positive.
- Product StockQuantity cannot be negative.
- Product CategoryId must reference an existing Category.
- Category deletion is restricted when Products exist.

## Normalization

The Category and Product data are stored separately.

Category information is not duplicated in every Product record.

CategoryId is used as the foreign key.

## EF Core

- DbSet<Category>
- DbSet<Product>
- Fluent API configuration
- Primary key configuration
- Foreign key configuration
- Unique index
- Check constraints
- EF Core migrations

## Queries and Relationships

Database operations are handled using EF Core LINQ.

Related entities are retrieved using Include().

No manually written SQL queries are used.

## Day 2 Status

- Category model created.
- Product model created.
- One-to-many relationship configured.
- Database migration applied.
- Category CRUD APIs created.
- Product CRUD APIs created.
- Backend tests implemented.
- Angular listings integrated.