
(function () {
    'use strict';

    if (window.lancamentos_ptbr_loaded) return;
    window.lancamentos_ptbr_loaded = true;

    var ID = 'lancamentos_ptbr';
    var API_KEY = '373b661c5e215df0820f180444a8f9c206ca8e47';
    var BASE = 'https://api.themoviedb.org/3';
    var IMG = 'https://image.tmdb.org/t/p/w500';

    function Component(object) {
        var self = this;
        var network = new Lampa.Reguest();
        var html = $('<div class="lanptbr"></div>');
        var scroll = new Lampa.Scroll({
            mask: true,
            over: true
        });

        var elements = [];
        var sections = [
            {title: 'Filmes em cartaz', path: '/movie/now_playing', type: 'movie'},
            {title: 'Próximos filmes', path: '/movie/upcoming', type: 'movie'},
            {title: 'Filmes populares', path: '/movie/popular', type: 'movie'},
            {title: 'Séries no ar', path: '/tv/on_the_air', type: 'tv'},
            {title: 'Séries populares', path: '/tv/popular', type: 'tv'}
        ];

        this.create = function () {
            html.append(scroll.render(true));
            self.activity.loader(true);
            loadSection(0);
            return html;
        };

        function loadSection(index) {
            if (index >= sections.length) {
                self.activity.loader(false);
                return;
            }

            var section = sections[index];

            var url = BASE + section.path +
                '?api_key=' + API_KEY +
                '&language=pt-BR&region=BR&page=1';

            network.silent(url, function (response) {
                if (response && response.results) {
                    addSection(section.title, response.results, section.type);
                }
                loadSection(index + 1);
            }, function () {
                loadSection(index + 1);
            });
        }

        function addSection(title, results, type) {
            var heading = $('<div class="head" style="padding:20px;font-size:22px;"></div>');
            heading.text(title);
            scroll.append(heading);

            results.forEach(function (item) {
                var name = item.title || item.name || 'Sem título';
                var year = (item.release_date || item.first_air_date || '').substring(0, 4);

                var card = $('<div class="selector" style="padding:12px;margin:5px;border-bottom:1px solid #444;"></div>');
                var content = $('<div style="display:flex;align-items:center;"></div>');

                if (item.poster_path) {
                    var poster = $('<img style="width:65px;height:95px;object-fit:cover;margin-right:15px;">');
                    poster.attr('src', IMG + item.poster_path);
                    content.append(poster);
                }

                var info = $('<div></div>');
                $('<div style="font-size:17px;"></div>').text(name).appendTo(info);
                $('<div style="opacity:.7;font-size:13px;"></div>').text(year).appendTo(info);

                content.append(info);
                card.append(content);

                card.on('hover:enter', function () {
                    Lampa.Activity.push({
                        component: 'full',
                        id: item.id,
                        method: type,
                        source: 'tmdb'
                    });
                });

                scroll.append(card);
                elements.push(card);
            });
        }

        this.start = function () {
            Lampa.Controller.add('lanptbr', {
                toggle: function () {
                    Lampa.Controller.collectionSet(scroll.render());
                    Lampa.Controller.collectionFocus(elements[0] || false, scroll.render());
                },
                back: self.back
            });

            Lampa.Controller.toggle('lanptbr');
        };

        this.back = function () {
            Lampa.Activity.backward();
        };

        this.render = function () {
            return html;
        };

        this.destroy = function () {
            network.clear();
            scroll.destroy();
            html.remove();
        };
    }

    function init() {
        if (!window.Lampa) return;

        Lampa.Component.add(ID, Component);

        Lampa.Settings.add({
            title: 'Lançamentos PT-BR',
            group: 'plugins',
            subtitle: 'Filmes e séries recentes',
            onSelect: function () {
                Lampa.Activity.push({
                    title: 'Lançamentos PT-BR',
                    component: ID,
                    page: 1
                });
            }
        });
    }

    if (window.appready) {
        init();
    } else {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') init();
        });
    }
})();
