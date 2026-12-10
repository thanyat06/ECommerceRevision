namespace ECommerce.API.DTOs.Products;

public class PagedProductResponseDto
{
    public IEnumerable<ProductResponseDto> Products { get; set; }
        = new List<ProductResponseDto>();

    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalCount { get; set; }
    public int TotalPages { get; set; }
}