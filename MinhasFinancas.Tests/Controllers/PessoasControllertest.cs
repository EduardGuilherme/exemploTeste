using Microsoft.AspNetCore.Mvc;
using MinhasFinancas.API.Controllers;
using MinhasFinancas.Application.DTOs;
using MinhasFinancas.Application.Services;
using MinhasFinancas.Domain.ValueObjects;
using Moq;
 
namespace MinhasFinancas.Tests.Unit.Controllers;
 
public class PessoasControllerTests
{
    private readonly Mock<IPessoaService> _serviceMock;
    private readonly PessoasController _controller;
 
    public PessoasControllerTests()
    {
        _serviceMock = new Mock<IPessoaService>();
        _controller = new PessoasController(_serviceMock.Object);
    }
 
    // ── GetAll ──────────────────────────────────────────────────────────────
 
    [Fact]
    public async Task GetAll_DeveRetornar200_ComResultadoPaginado()
    {
        var pagedResult = new PagedResult<PessoaDto>
        {
            Items = new List<PessoaDto> { BuildPessoaDto() },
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
            .ReturnsAsync(new PagedResult<PessoaDto>());
 
        await _controller.GetAll(page: 2, pageSize: 10, search: "João");
 
        _serviceMock.Verify(s => s.GetAllAsync(It.Is<PagedRequest>(r =>
            r.Page == 2 && r.PageSize == 10 && r.Search == "João")), Times.Once);
    }
 
    // ── GetById ─────────────────────────────────────────────────────────────
 
    [Fact]
    public async Task GetById_QuandoEncontrado_DeveRetornar200()
    {
        var id = Guid.NewGuid();
        var dto = BuildPessoaDto(id);
 
        _serviceMock.Setup(s => s.GetByIdAsync(id)).ReturnsAsync(dto);
 
        var result = await _controller.GetById(id);
 
        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(dto, ok.Value);
    }
 
    [Fact]
    public async Task GetById_QuandoNaoEncontrado_DeveRetornar404()
    {
        _serviceMock.Setup(s => s.GetByIdAsync(It.IsAny<Guid>())).ReturnsAsync((PessoaDto?)null);
 
        var result = await _controller.GetById(Guid.NewGuid());
 
        Assert.IsType<NotFoundResult>(result);
    }
 
    // ── Create ──────────────────────────────────────────────────────────────
 
    [Fact]
    public async Task Create_ComDadosValidos_DeveRetornar201()
    {
        var dto = new CreatePessoaDto { Nome = "Maria Silva", DataNascimento = new DateTime(1990, 5, 15) };
        var created = BuildPessoaDto();
 
        _serviceMock.Setup(s => s.CreateAsync(dto)).ReturnsAsync(created);
 
        var result = await _controller.Create(dto);
 
        var createdAt = Assert.IsType<CreatedAtActionResult>(result);
        Assert.Equal(nameof(_controller.GetById), createdAt.ActionName);
        Assert.Equal(created, createdAt.Value);
    }
 
    [Fact]
    public async Task Create_ComModelStateInvalido_DeveRetornar400()
    {
        _controller.ModelState.AddModelError("Nome", "Nome é obrigatório.");
 
        var result = await _controller.Create(new CreatePessoaDto());
 
        Assert.IsType<BadRequestObjectResult>(result);
        _serviceMock.Verify(s => s.CreateAsync(It.IsAny<CreatePessoaDto>()), Times.Never);
    }
 
    // ── Update ──────────────────────────────────────────────────────────────
 
    [Fact]
    public async Task Update_ComDadosValidos_DeveRetornar204()
    {
        var id = Guid.NewGuid();
        var dto = new UpdatePessoaDto { Nome = "Maria Atualizada", DataNascimento = new DateTime(1990, 5, 15) };
 
        _serviceMock.Setup(s => s.UpdateAsync(id, dto)).Returns(Task.CompletedTask);
 
        var result = await _controller.Update(id, dto);
 
        Assert.IsType<NoContentResult>(result);
    }
 
    [Fact]
    public async Task Update_QuandoNaoEncontrado_DeveRetornar404()
    {
        var id = Guid.NewGuid();
 
        _serviceMock.Setup(s => s.UpdateAsync(id, It.IsAny<UpdatePessoaDto>()))
            .ThrowsAsync(new KeyNotFoundException());
 
        var result = await _controller.Update(id, new UpdatePessoaDto());
 
        Assert.IsType<NotFoundResult>(result);
    }
 
    [Fact]
    public async Task Update_ComModelStateInvalido_DeveRetornar400()
    {
        _controller.ModelState.AddModelError("Nome", "Nome é obrigatório.");
 
        var result = await _controller.Update(Guid.NewGuid(), new UpdatePessoaDto());
 
        Assert.IsType<BadRequestObjectResult>(result);
        _serviceMock.Verify(s => s.UpdateAsync(It.IsAny<Guid>(), It.IsAny<UpdatePessoaDto>()), Times.Never);
    }
 
    // ── Delete ──────────────────────────────────────────────────────────────
 
    [Fact]
    public async Task Delete_QuandoEncontrado_DeveRetornar204()
    {
        var id = Guid.NewGuid();
        _serviceMock.Setup(s => s.DeleteAsync(id)).Returns(Task.CompletedTask);
 
        var result = await _controller.Delete(id);
 
        Assert.IsType<NoContentResult>(result);
    }
 
    [Fact]
    public async Task Delete_QuandoNaoEncontrado_DeveRetornar404()
    {
        _serviceMock.Setup(s => s.DeleteAsync(It.IsAny<Guid>())).ThrowsAsync(new KeyNotFoundException());
 
        var result = await _controller.Delete(Guid.NewGuid());
 
        Assert.IsType<NotFoundResult>(result);
    }
 
    // ── Helpers ─────────────────────────────────────────────────────────────
 
    private static PessoaDto BuildPessoaDto(Guid? id = null) => new()
    {
        Id = id ?? Guid.NewGuid(),
        Nome = "João Teste",
        DataNascimento = new DateTime(1985, 3, 20),
        Idade = 40
    };
}