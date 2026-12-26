/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef YTDEC_OUTPUT_PATH_H
#define YTDEC_OUTPUT_PATH_H

#include <cstddef>
#include <string>

namespace ytdec {

constexpr char kDefaultOutput[] = "/dev/shm/mgu-video-ridetube";

inline bool rezka_output_path(const std::string &path)
{
    constexpr char prefix[] = "/dev/shm/mgu-video-rezka";
    constexpr std::size_t prefix_size = sizeof(prefix) - 1;
    constexpr std::size_t renderer_limit = sizeof("/dev/shm/mgu-video-") - 1 + 64;
    if (path.compare(0, prefix_size, prefix) != 0 || path.size() > renderer_limit)
        return false;
    return path.find_first_not_of("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_.",
                                  prefix_size) == std::string::npos;
}

}  // namespace ytdec

#endif
