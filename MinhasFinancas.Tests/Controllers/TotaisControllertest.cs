using Microsoft.AspNetCore.Mvc;
using MinhasFinancas.API.Controllers;
using MinhasFinancas.Application.Services;
using MinhasFinancas.Domain.ValueObjects;
using Moq;

namespace MinhasFinancas.Tests.Unit.Controllers;

public class TotaisControllerTests
{
    private readonly Mock<ITotalService> _serviceMock;
    private readonly TotaisController _controller;

    public TotaisControllerTests()
    {
        _serviceMock = new Mock<ITotalService>();
        _controller = new TotaisController(_serviceMock.Object);
    }

    // ── GetTotaisPorPessoa ──────────────────────────────────────────────────

    [Fact]
    public async Task GetTotaisPorPessoa_DeveRetornar200_ComResultadoPaginado()
    {
        var pagedResult = new PagedResult<TotalPorPessoa>
        {
            Items = new List<TotalPorPessoa> { BuildTotalPorPessoa() },
            TotalCount = 1,
            Page = 1,
            PageSize = 20
        };

        _serviceMock
            .Setup(s => s.GetTotaisPorPessoaAsync(It.IsAny<TotaisPorPessoaFilter?>(), It.IsAny<PagedRequest>()))
            .ReturnsAsync(pagedResult);

        var result = await _controller.GetTotaisPorPessoa();

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(pagedResult, ok.Value);
    }

    [Fact]
    public async Task GetTotaisPorPessoa_SemFiltro_DevePassarFiltroNulo()
    {
        _serviceMock
            .Setup(s => s.GetTotaisPorPessoaAsync(It.IsAny<TotaisPorPessoaFilter?>(), It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<TotalPorPessoa>());

        await _controller.GetTotaisPorPessoa(filter: null, page: 1, pageSize: 20);

        _serviceMock.Verify(s => s.GetTotaisPorPessoaAsync(
            null,
            It.IsAny<PagedRequest>()), Times.Once);
    }

    [Fact]
    public async Task GetTotaisPorPessoa_ComFiltro_DevePassarFiltroCorretamente()
    {
        var filter = new TotaisPorPessoaFilter { /* preencha conforme campos disponíveis */ };

        _serviceMock
            .Setup(s => s.GetTotaisPorPessoaAsync(filter, It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<TotalPorPessoa>());

        await _controller.GetTotaisPorPessoa(filter: filter, page: 1, pageSize: 20);

        _serviceMock.Verify(s => s.GetTotaisPorPessoaAsync(
            filter,
            It.IsAny<PagedRequest>()), Times.Once);
    }

    [Fact]
    public async Task GetTotaisPorPessoa_DevePassarParametrosDePaginacaoCorretamente()
    {
        _serviceMock
            .Setup(s => s.GetTotaisPorPessoaAsync(It.IsAny<TotaisPorPessoaFilter?>(), It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<TotalPorPessoa>());

        await _controller.GetTotaisPorPessoa(filter: null, page: 3, pageSize: 10);

        _serviceMock.Verify(s => s.GetTotaisPorPessoaAsync(
            It.IsAny<TotaisPorPessoaFilter?>(),
            It.Is<PagedRequest>(r => r.Page == 3 && r.PageSize == 10)), Times.Once);
    }

    [Fact]
    public async Task GetTotaisPorPessoa_QuandoSemResultados_DeveRetornar200ComListaVazia()
    {
        var pagedResult = new PagedResult<TotalPorPessoa>
        {
            Items = new List<TotalPorPessoa>(),
            TotalCount = 0,
            Page = 1,
            PageSize = 20
        };

        _serviceMock
            .Setup(s => s.GetTotaisPorPessoaAsync(It.IsAny<TotaisPorPessoaFilter?>(), It.IsAny<PagedRequest>()))
            .ReturnsAsync(pagedResult);

        var result = await _controller.GetTotaisPorPessoa();

        var ok = Assert.IsType<OkObjectResult>(result);
        var body = Assert.IsType<PagedResult<TotalPorPessoa>>(ok.Value);
        Assert.Empty(body.Items);
    }

    // ── GetTotaisPorCategoria ───────────────────────────────────────────────

    [Fact]
    public async Task GetTotaisPorCategoria_DeveRetornar200_ComResultadoPaginado()
    {
        var pagedResult = new PagedResult<TotalPorCategoria>
        {
            Items = new List<TotalPorCategoria> { BuildTotalPorCategoria() },
            TotalCount = 1,
            Page = 1,
            PageSize = 20
        };

        _serviceMock
            .Setup(s => s.GetTotaisPorCategoriaAsync(It.IsAny<TotaisPorCategoriaFilter?>(), It.IsAny<PagedRequest>()))
            .ReturnsAsync(pagedResult);

        var result = await _controller.GetTotaisPorCategoria();

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(pagedResult, ok.Value);
    }

    [Fact]
    public async Task GetTotaisPorCategoria_SemFiltro_DevePassarFiltroNulo()
    {
        _serviceMock
            .Setup(s => s.GetTotaisPorCategoriaAsync(It.IsAny<TotaisPorCategoriaFilter?>(), It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<TotalPorCategoria>());

        await _controller.GetTotaisPorCategoria(filter: null, page: 1, pageSize: 20);

        _serviceMock.Verify(s => s.GetTotaisPorCategoriaAsync(
            null,
            It.IsAny<PagedRequest>()), Times.Once);
    }

    [Fact]
    public async Task GetTotaisPorCategoria_ComFiltro_DevePassarFiltroCorretamente()
    {
        var filter = new TotaisPorCategoriaFilter { /* preencha conforme campos disponíveis */ };

        _serviceMock
            .Setup(s => s.GetTotaisPorCategoriaAsync(filter, It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<TotalPorCategoria>());

        await _controller.GetTotaisPorCategoria(filter: filter, page: 1, pageSize: 20);

        _serviceMock.Verify(s => s.GetTotaisPorCategoriaAsync(
            filter,
            It.IsAny<PagedRequest>()), Times.Once);
    }

    [Fact]
    public async Task GetTotaisPorCategoria_DevePassarParametrosDePaginacaoCorretamente()
    {
        _serviceMock
            .Setup(s => s.GetTotaisPorCategoriaAsync(It.IsAny<TotaisPorCategoriaFilter?>(), It.IsAny<PagedRequest>()))
            .ReturnsAsync(new PagedResult<TotalPorCategoria>());

        await _controller.GetTotaisPorCategoria(filter: null, page: 2, pageSize: 5);

        _serviceMock.Verify(s => s.GetTotaisPorCategoriaAsync(
            It.IsAny<TotaisPorCategoriaFilter?>(),
            It.Is<PagedRequest>(r => r.Page == 2 && r.PageSize == 5)), Times.Once);
    }

    [Fact]
    public async Task GetTotaisPorCategoria_QuandoSemResultados_DeveRetornar200ComListaVazia()
    {
        var pagedResult = new PagedResult<TotalPorCategoria>
        {
            Items = new List<TotalPorCategoria>(),
            TotalCount = 0,
            Page = 1,
            PageSize = 20
        };

        _serviceMock
            .Setup(s => s.GetTotaisPorCategoriaAsync(It.IsAny<TotaisPorCategoriaFilter?>(), It.IsAny<PagedRequest>()))
            .ReturnsAsync(pagedResult);

        var result = await _controller.GetTotaisPorCategoria();

        var ok = Assert.IsType<OkObjectResult>(result);
        var body = Assert.IsType<PagedResult<TotalPorCategoria>>(ok.Value);
        Assert.Empty(body.Items);
    }

    // ── Helpers ─────────────────────────────────────────────────────────────

    private static TotalPorPessoa BuildTotalPorPessoa() => new()
    {
        // Ajuste as propriedades conforme a definição de TotalPorPessoa no seu domínio
    };

    private static TotalPorCategoria BuildTotalPorCategoria() => new()
    {
        // Ajuste as propriedades conforme a definição de TotalPorCategoria no seu domínio
    };
}