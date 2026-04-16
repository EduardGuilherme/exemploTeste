using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MinhasFinancas.API.Controllers;
using MinhasFinancas.Application.DTOs;
using MinhasFinancas.Application.Services;
using MinhasFinancas.Domain.Entities;
using MinhasFinancas.Domain.ValueObjects;
using Moq;
 
namespace MinhasFinancas.Tests.Unit.Controllers;
 
// ═══════════════════════════════════════════════════════════════════════════
// CategoriasController
// ═══════════════════════════════════════════════════════════════════════════
 
public class CategoriasControllerTests
{
    private readonly Mock<ICategoriaService> _serviceMock;
    private readonly CategoriasController _controller;
 
    public CategoriasControllerTests()
    {
        _serviceMock = new Mock<ICategoriaService>();
        _controller = new CategoriasController(_serviceMock.Object);
    }
 
    [Fact]
    public async Task GetAll_DeveRetornar200_ComResultadoPaginado()
    {
        var pagedResult = new PagedResult<CategoriaDto>
        {
            Items = new List<CategoriaDto> { BuildCategoriaDto() },
            TotalCount = 1,
            Page = 1,
            PageSize = 20
        };
 
        _serviceMock
            .Setup(s => s.GetAllAsync(It.IsAny<PagedRequest>()))
            .ReturnsAsync(pagedResult);
 
        var result = await _controller.GetAll();
 
        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(pagedResult, ok.Value);
    }
 
    [Fact]
    public async Task GetAll_DevePassarParametrosDePaginacaoCorretamente()
    {
        _serviceMock
            .Setup(s => s.GetAllAsync(It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<CategoriaDto>());
 
        await _controller.GetAll(page: 3, pageSize: 5, search: "Alimentação");
 
        _serviceMock.Verify(s => s.GetAllAsync(It.Is<PagedRequest>(r =>
            r.Page == 3 && r.PageSize == 5 && r.Search == "Alimentação")), Times.Once);
    }
 
    [Fact]
    public async Task GetById_QuandoEncontrado_DeveRetornar200()
    {
        var id = Guid.NewGuid();
        var dto = BuildCategoriaDto(id);
 
        _serviceMock.Setup(s => s.GetByIdAsync(id)).ReturnsAsync(dto);
 
        var result = await _controller.GetById(id);
 
        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(dto, ok.Value);
    }
 
    [Fact]
    public async Task GetById_QuandoNaoEncontrado_DeveRetornar404()
    {
        _serviceMock.Setup(s => s.GetByIdAsync(It.IsAny<Guid>())).ReturnsAsync((CategoriaDto?)null);
 
        var result = await _controller.GetById(Guid.NewGuid());
 
        Assert.IsType<NotFoundResult>(result);
    }
 
    [Fact]
    public async Task Create_ComDadosValidos_DeveRetornar201()
    {
        var dto = new CreateCategoriaDto { Descricao = "Lazer", Finalidade = Categoria.EFinalidade.Despesa };
        var created = BuildCategoriaDto();
 
        _serviceMock.Setup(s => s.CreateAsync(dto)).ReturnsAsync(created);
 
        var result = await _controller.Create(dto);
 
        var createdAt = Assert.IsType<CreatedAtActionResult>(result);
        Assert.Equal(StatusCodes.Status201Created, createdAt.StatusCode);
        Assert.Equal(created, createdAt.Value);
    }
 
    [Fact]
    public async Task Create_ComModelStateInvalido_DeveRetornar400()
    {
        _controller.ModelState.AddModelError("Descricao", "Descrição é obrigatória.");
 
        var result = await _controller.Create(new CreateCategoriaDto());
 
        Assert.IsType<BadRequestObjectResult>(result);
        _serviceMock.Verify(s => s.CreateAsync(It.IsAny<CreateCategoriaDto>()), Times.Never);
    }
 
    private static CategoriaDto BuildCategoriaDto(Guid? id = null) => new()
    {
        Id = id ?? Guid.NewGuid(),
        Descricao = "Alimentação",
        Finalidade = Categoria.EFinalidade.Despesa
    };
}
 
// ═══════════════════════════════════════════════════════════════════════════
// TransacoesController
// ═══════════════════════════════════════════════════════════════════════════
 
public class TransacoesControllerTests
{
    private readonly Mock<ITransacaoService> _serviceMock;
    private readonly TransacoesController _controller;
 
    public TransacoesControllerTests()
    {
        _serviceMock = new Mock<ITransacaoService>();
        _controller = new TransacoesController(_serviceMock.Object);
    }
 
    [Fact]
    public async Task GetAll_DeveRetornar200_ComResultadoPaginado()
    {
        var pagedResult = new PagedResult<TransacaoDto>
        {
            Items = new List<TransacaoDto> { BuildTransacaoDto() },
            TotalCount = 1,
            Page = 1,
            PageSize = 20
        };
 
        _serviceMock
            .Setup(s => s.GetAllAsync(It.IsAny<PagedRequest>()))
            .ReturnsAsync(pagedResult);
 
        var result = await _controller.GetAll();
 
        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(pagedResult, ok.Value);
    }
 
    [Fact]
    public async Task GetById_QuandoEncontrado_DeveRetornar200()
    {
        var id = Guid.NewGuid();
        var dto = BuildTransacaoDto(id);
 
        _serviceMock.Setup(s => s.GetByIdAsync(id)).ReturnsAsync(dto);
 
        var result = await _controller.GetById(id);
 
        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(dto, ok.Value);
    }
 
    [Fact]
    public async Task GetById_QuandoNaoEncontrado_DeveRetornar404()
    {
        _serviceMock.Setup(s => s.GetByIdAsync(It.IsAny<Guid>())).ReturnsAsync((TransacaoDto?)null);
 
        var result = await _controller.GetById(Guid.NewGuid());
 
        Assert.IsType<NotFoundResult>(result);
    }
 
    [Fact]
    public async Task Create_ComDadosValidos_DeveRetornar201()
    {
        var dto = BuildCreateTransacaoDto();
        var created = BuildTransacaoDto();
 
        _serviceMock.Setup(s => s.CreateAsync(dto)).ReturnsAsync(created);
 
        var result = await _controller.Create(dto);
 
        var createdAt = Assert.IsType<CreatedAtActionResult>(result);
        Assert.Equal(StatusCodes.Status201Created, createdAt.StatusCode);
        Assert.Equal(created, createdAt.Value);
    }
 
    [Fact]
    public async Task Create_ComModelStateInvalido_DeveRetornar400()
    {
        _controller.ModelState.AddModelError("Descricao", "Descrição é obrigatória.");
 
        var result = await _controller.Create(new CreateTransacaoDto());
 
        Assert.IsType<BadRequestObjectResult>(result);
        _serviceMock.Verify(s => s.CreateAsync(It.IsAny<CreateTransacaoDto>()), Times.Never);
    }
 
    [Fact]
    public async Task Create_QuandoArgumentoInvalido_DeveRetornar400()
    {
        var dto = BuildCreateTransacaoDto();
 
        _serviceMock.Setup(s => s.CreateAsync(dto))
            .ThrowsAsync(new ArgumentException("Categoria não encontrada."));
 
        var result = await _controller.Create(dto);
 
        var bad = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Contains("Categoria não encontrada", bad.Value?.ToString(), StringComparison.OrdinalIgnoreCase);
    }
 
    private static CreateTransacaoDto BuildCreateTransacaoDto() => new()
    {
        Descricao = "Supermercado",
        Valor = 150.00m,
        Tipo = Transacao.ETipo.Despesa,
        CategoriaId = Guid.NewGuid(),
        PessoaId = Guid.NewGuid(),
        Data = DateTime.Today
    };
 
    private static TransacaoDto BuildTransacaoDto(Guid? id = null) => new()
    {
        Id = id ?? Guid.NewGuid(),
        Descricao = "Supermercado",
        Valor = 150.00m,
        Tipo = Transacao.ETipo.Despesa,
        CategoriaId = Guid.NewGuid(),
        CategoriaDescricao = "Alimentação",
        PessoaId = Guid.NewGuid(),
        PessoaNome = "João",
        Data = DateTime.Today
    };
}